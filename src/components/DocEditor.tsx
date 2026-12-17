"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { api, ApiError } from "@/lib/client";
import { createAutosaver, SaveError, type SaveStatus } from "@/lib/autosave";
import type { DocDetail } from "@/lib/documents";
import type { TiptapDoc } from "@/lib/validation";
import { Toolbar } from "./Toolbar";
import { SharePanel } from "./SharePanel";

type Patch = { title?: string; content?: TiptapDoc };

const STATUS_TEXT: Record<SaveStatus["state"], string> = {
  idle: "All changes saved",
  saving: "Saving…",
  saved: "Saved",
  retrying: "Couldn't save, retrying…",
  failed: "",
};

export function DocEditor({ doc }: { doc: DocDetail }) {
  const router = useRouter();
  const [title, setTitle] = useState(doc.title);
  const [titleError, setTitleError] = useState("");
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });

  const saver = useMemo(
    () =>
      createAutosaver<Patch>({
        onStatus: setStatus,
        save: async (patch) => {
          try {
            await api(`/api/documents/${doc.id}`, { method: "PATCH", body: patch });
          } catch (e) {
            const err = e as ApiError;
            // Network errors and 5xx are worth retrying; 4xx (e.g. access removed) are not.
            throw new SaveError(err.message, err.status === 0 || err.status >= 500);
          }
        },
      }),
    [doc.id],
  );

  const editor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: "Start writing…" })],
    content: doc.content,
    immediatelyRender: false, // avoid SSR hydration mismatch
    editorProps: { attributes: { class: "prose-doc min-h-[60vh] px-8 py-6 focus:outline-none", "aria-label": "Document content" } },
    onUpdate: ({ editor: e }) => saver.update({ content: e.getJSON() as TiptapDoc }),
    onBlur: () => saver.flush(),
  });

  // Warn before leaving with unsaved changes; save on tab hide.
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (saver.hasUnsaved()) e.preventDefault();
    };
    const hide = () => document.visibilityState === "hidden" && saver.flush();
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("visibilitychange", hide);
      saver.flush();
      saver.dispose();
    };
  }, [saver]);

  function onTitleChange(value: string) {
    setTitle(value);
    if (value.trim().length === 0) {
      setTitleError("Title can't be empty. It won't be saved until you add one.");
      return;
    }
    if (value.length > 200) {
      setTitleError("Title must be 200 characters or fewer.");
      return;
    }
    setTitleError("");
    saver.update({ title: value.trim() });
  }

  async function deleteDoc() {
    if (!confirm(`Delete “${title}”? This can't be undone.`)) return;
    try {
      await api(`/api/documents/${doc.id}`, { method: "DELETE" });
      router.push("/");
    } catch (e) {
      alert((e as Error).message);
    }
  }

  const isOwner = doc.role === "owner";

  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href="/" className="text-slate-500 hover:text-slate-800">
          ← All documents
        </Link>
        <div className="flex items-center gap-3">
          <SaveIndicator status={status} />
          {isOwner && (
            <button onClick={deleteDoc} className="text-slate-400 hover:text-red-600">
              Delete
            </button>
          )}
        </div>
      </div>

      <div>
        <input
          aria-label="Document title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          onBlur={() => saver.flush()}
          maxLength={220}
          className={`w-full rounded-md bg-transparent px-1 text-3xl font-semibold focus:outline-none focus:ring-2 ${
            titleError ? "ring-2 ring-red-300" : "focus:ring-indigo-200"
          }`}
        />
        {titleError && <p className="mt-1 px-1 text-sm text-red-700">{titleError}</p>}
        <p className="mt-1 px-1 text-sm text-slate-500">
          {isOwner ? (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700 ring-1 ring-slate-200">Owner</span>
          ) : (
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700 ring-1 ring-indigo-200">
              Shared with you · can edit · owned by {doc.ownerName}
            </span>
          )}
          {!isOwner && <span className="ml-2 text-xs text-slate-400">Only the owner can change sharing or delete.</span>}
        </p>
      </div>

      <div className={`grid gap-6 ${isOwner ? "lg:grid-cols-[1fr_18rem]" : ""}`}>
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b border-slate-200" />}
          <EditorContent editor={editor} />
        </div>
        {isOwner && (
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <SharePanel docId={doc.id} ownerId={doc.ownerId} initial={doc.sharedWith} />
          </aside>
        )}
      </div>
    </main>
  );
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status.state === "failed") {
    return (
      <span role="alert" className="rounded-md bg-red-50 px-2 py-1 text-red-800 ring-1 ring-red-200">
        Not saved: {status.message} Copy your recent changes before leaving.
      </span>
    );
  }
  const color = status.state === "retrying" ? "text-amber-700" : status.state === "saving" ? "text-slate-500" : "text-emerald-700";
  return (
    <span aria-live="polite" className={color}>
      {STATUS_TEXT[status.state]}
    </span>
  );
}

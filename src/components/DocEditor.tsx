"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { api, ApiError } from "@/lib/client";
import { createAutosaver, SaveError, type SaveStatus } from "@/lib/autosave";
import type { DocDetail } from "@/lib/documents";
import type { TiptapDoc } from "@/lib/validation";
import { Toolbar } from "./Toolbar";
import { SharePanel } from "./SharePanel";
import { ExportMenu } from "./ExportMenu";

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
  const titleRef = useRef<HTMLTextAreaElement>(null);
  // Long titles wrap. CSS field-sizing grows the box; this is the fallback for browsers without it.
  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });

  // The autosaver lives exactly as long as this effect: created on mount/show, disposed (pending
  // edits sent) on unmount/hide. A disposed saver is never reused, so nothing stale can be saved.
  const saverRef = useRef<ReturnType<typeof createAutosaver<Patch>> | null>(null);
  const saver = {
    update: (p: Partial<Patch>) => saverRef.current?.update(p),
    flush: () => saverRef.current?.flush(),
  };

  const editor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: "Start writing…" })],
    content: doc.content,
    immediatelyRender: false, // avoid SSR hydration mismatch
    editorProps: { attributes: { class: "prose-doc min-h-[50vh] focus:outline-none", "aria-label": "Document content" } },
    onUpdate: ({ editor: e }) => saver.update({ content: e.getJSON() as TiptapDoc }),
    onBlur: () => saver.flush(),
  });

  // Autosave + warn before leaving with unsaved changes; save on tab hide.
  useEffect(() => {
    const s = createAutosaver<Patch>({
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
    });
    saverRef.current = s;
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (s.hasUnsaved()) e.preventDefault();
    };
    const hide = () => document.visibilityState === "hidden" && s.flush();
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("visibilitychange", hide);
      if (saverRef.current === s) saverRef.current = null;
      s.dispose(); // sends any pending edits now
    };
  }, [doc.id]);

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

  // Document name in the browser tab.
  useEffect(() => {
    document.title = `${title.trim() || "Untitled document"} · Collab Docs`;
  }, [title]);

  return (
    <main className="print-shell flex-1 pb-16">
      {/* Sticky formatting bar */}
      <div className="no-print sticky top-14 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-2 sm:px-4">
          <div className="flex min-w-0 items-center">
            <Link
              href="/"
              title="All documents"
              aria-label="All documents"
              className="focus-ring mr-1 rounded-md px-2 py-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              ←
            </Link>
            {editor ? <Toolbar editor={editor} /> : <div className="h-11" />}
          </div>
          <div className="flex items-center gap-2 py-1.5 pr-1 text-sm">
            <SaveIndicator status={status} />
            {editor && <ExportMenu editor={editor} title={title} />}
            {isOwner && (
              <button
                onClick={deleteDoc}
                className="focus-ring rounded-md px-2 py-1 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={`mx-auto mt-6 grid max-w-6xl gap-6 px-3 sm:px-6 ${isOwner ? "lg:grid-cols-[minmax(0,1fr)_18rem]" : ""}`}>
        {/* The page */}
        <article className="print-page mx-auto w-full max-w-[800px] rounded-lg border border-slate-200 bg-white px-5 py-8 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_8px_24px_rgba(15,23,42,0.06)] sm:px-14 sm:py-12">
          <textarea
            ref={titleRef}
            aria-label="Document title"
            rows={1}
            value={title}
            onChange={(e) => onTitleChange(e.target.value.replace(/\s*\n\s*/g, " "))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // titles are one line; Enter moves to the text
                editor?.commands.focus("start");
              }
            }}
            onBlur={() => saver.flush()}
            maxLength={220}
            placeholder="Untitled document"
            className={`block w-full resize-none overflow-hidden break-words [field-sizing:content] rounded-md bg-transparent text-3xl font-bold tracking-tight text-slate-900 transition placeholder:text-slate-300 focus:outline-none focus-visible:ring-2 sm:text-4xl ${
              titleError ? "ring-2 ring-red-300" : "focus-visible:ring-indigo-200"
            }`}
          />
          {titleError && (
            <p role="alert" className="no-print mt-1 text-sm text-red-700">
              {titleError}
            </p>
          )}
          <p className="no-print mt-2 flex flex-wrap items-center gap-2 text-xs">
            {isOwner ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">Owner</span>
            ) : (
              <>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700 ring-1 ring-indigo-100">
                  Shared with you · can edit · owned by {doc.ownerName}
                </span>
                <span className="text-slate-400">Only the owner can change sharing or delete.</span>
              </>
            )}
          </p>
          <hr className="no-print my-6 border-slate-100" />
          <EditorContent editor={editor} />
        </article>

        {isOwner && (
          <aside className="no-print lg:sticky lg:top-32 lg:self-start">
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
      <span role="alert" className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800 ring-1 ring-red-200">
        Not saved: {status.message} Copy your recent changes before leaving.
      </span>
    );
  }
  const style =
    status.state === "retrying"
      ? "bg-amber-50 text-amber-800 ring-amber-200"
      : status.state === "saving"
        ? "bg-slate-50 text-slate-500 ring-slate-200"
        : "bg-emerald-50 text-emerald-700 ring-emerald-100";
  return (
    <span aria-live="polite" className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition-colors ${style}`}>
      {STATUS_TEXT[status.state]}
    </span>
  );
}

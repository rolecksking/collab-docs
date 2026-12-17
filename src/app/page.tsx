"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createOnce } from "@/lib/once";
import { CardMenu } from "@/components/CardMenu";
import { api, timeAgo } from "@/lib/client";
import { ACCEPT, MAX_UPLOAD_BYTES, SUPPORTED, SUPPORTED_LABEL } from "@/lib/upload-rules";
import type { DocSummary } from "@/lib/documents";

type Lists = { owned: DocSummary[]; shared: DocSummary[] };

export default function Home() {
  const router = useRouter();
  const [lists, setLists] = useState<Lists | null>(null);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);

  // Gates so a double click (or drop) starts only one create/import.
  const [createGate] = useState(createOnce);
  const [importGate] = useState(createOnce);

  useEffect(() => {
    // Next keeps this page mounted but hidden (React <Activity>) after we navigate to a
    // document; this effect re-runs each time the page is shown, and its cleanup runs when
    // it is hidden. Reset the buttons there so "Creating…" never sticks, and refresh lists.
    let live = true;
    const resetButtons = () => {
      createGate.reset();
      importGate.reset();
      setCreating(false);
      setImporting(false);
    };
    const onPageShow = (e: PageTransitionEvent) => e.persisted && resetButtons(); // browser back/forward cache
    window.addEventListener("pageshow", onPageShow);
    api<Lists>("/api/documents")
      .then((l) => live && setLists(l))
      .catch((e) => live && setError(e.message));
    return () => {
      live = false;
      window.removeEventListener("pageshow", onPageShow);
      resetButtons();
    };
  }, [createGate, importGate]);

  const reload = () =>
    api<Lists>("/api/documents")
      .then(setLists)
      .catch((e) => setError(e.message));

  async function createDoc() {
    setError("");
    try {
      await createGate.run(async () => {
        setCreating(true);
        const { id } = await api<{ id: string }>("/api/documents", { method: "POST", body: { title: "Untitled document" } });
        router.push(`/docs/${id}`);
      });
    } catch (e) {
      setError((e as Error).message);
      setCreating(false);
    }
  }

  async function importDoc(file: File | undefined) {
    if (!file || importGate.busy) return;
    setError("");
    // Quick client-side checks; the server re-validates everything.
    if (!SUPPORTED.some((ext) => file.name.toLowerCase().endsWith(ext))) {
      setError(`“${file.name}” isn't supported. Upload a ${SUPPORTED_LABEL} file.`);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("That file is too large. The limit is 1 MB.");
      return;
    }
    try {
      await importGate.run(async () => {
        setImporting(true);
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/import", { method: "POST", body });
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error?.message ?? `Upload failed (${res.status}).`);
        router.push(`/docs/${data.id}`);
      });
    } catch (e) {
      setError(e instanceof TypeError ? "Can't reach the server. Check your connection." : (e as Error).message);
      setImporting(false);
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  // Accept a file dropped anywhere on the page.
  const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes("Files");
  const pageDrag = {
    onDragEnter: (e: React.DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current += 1;
      setDragging(true);
    },
    onDragOver: (e: React.DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    },
    onDragLeave: () => {
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      importDoc(e.dataTransfer.files[0]);
    },
  };

  return (
    <main {...pageDrag} className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
          <p className="mt-1 text-sm text-slate-500">Create, import and share documents with your team.</p>
        </div>
        <button
          onClick={createDoc}
          disabled={creating}
          className="focus-ring inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {creating ? "Creating…" : "+ New document"}
        </button>
      </div>

      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        disabled={importing}
        aria-describedby="drop-help"
        className={`focus-ring flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-7 text-center transition ${
          dragging ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-300 bg-white/60 text-slate-600 hover:border-indigo-300 hover:bg-white"
        } ${importing ? "cursor-wait opacity-70" : ""}`}
      >
        <FileIcon className={`h-8 w-8 ${dragging ? "text-indigo-500" : "text-slate-400"}`} />
        <span className="text-sm font-medium">
          {importing ? "Importing…" : dragging ? "Drop to import" : "Drop a .txt, .md or .docx file here, or click to upload"}
        </span>
        <span id="drop-help" className="text-xs text-slate-500">
          {SUPPORTED_LABEL} · max 1 MB · creates a new editable document
        </span>
      </button>
      <input
        ref={fileInput}
        type="file"
        accept={ACCEPT}
        className="hidden"
        aria-label="Import a .txt, .md or .docx file"
        onChange={(e) => importDoc(e.target.files?.[0])}
      />

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
          {error}
        </p>
      )}

      <DocGrid title="My documents" docs={lists?.owned} onChanged={reload} empty="You haven't created any documents yet. Start one with “New document” or drop a file above." />
      <DocGrid
        title="Shared with me"
        docs={lists?.shared}
        shared
        onChanged={reload}
        empty="Nothing has been shared with you yet. Documents others share with you will appear here."
      />
    </main>
  );
}

function DocGrid({ title, docs, empty, shared, onChanged }: { title: string; docs?: DocSummary[]; empty: string; shared?: boolean; onChanged: () => void }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        {title}
        {docs && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">{docs.length}</span>}
      </h2>
      {!docs ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white/50 p-6 text-center text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((d) => (
            <li key={d.id} className="relative">
              <Link
                href={`/docs/${d.id}`}
                className="focus-ring group flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <FileIcon className="h-5 w-5" />
                  </span>
                  <span className="line-clamp-2 pr-7 font-medium leading-snug text-slate-900 group-hover:text-indigo-700">{d.title}</span>
                </div>
                <div className="mt-auto space-y-0.5 text-xs">
                  {shared && <p className="text-slate-600">Owned by {d.ownerName}</p>}
                  {!shared && d.sharedWith.length > 0 && <p className="text-indigo-600">Shared with {d.sharedWith.join(", ")}</p>}
                  {!shared && d.sharedWith.length === 0 && <p className="text-slate-400">Only you</p>}
                  <p className="text-slate-400" title={new Date(d.updatedAt).toLocaleString()}>
                    Edited {timeAgo(d.updatedAt)}
                  </p>
                </div>
              </Link>
              {/* Outside the link, so using the menu never opens the document */}
              <CardMenu id={d.id} title={d.title} isOwner={!shared} onChanged={onChanged} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FileIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}

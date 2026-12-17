"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, timeAgo } from "@/lib/client";
import { MAX_UPLOAD_BYTES, SUPPORTED, SUPPORTED_LABEL } from "@/lib/upload-rules";
import type { DocSummary } from "@/lib/documents";

type Lists = { owned: DocSummary[]; shared: DocSummary[] };

export default function Home() {
  const router = useRouter();
  const [lists, setLists] = useState<Lists | null>(null);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api<Lists>("/api/documents")
      .then(setLists)
      .catch((e) => setError(e.message));
  }, []);

  async function createDoc() {
    setCreating(true);
    setError("");
    try {
      const { id } = await api<{ id: string }>("/api/documents", { method: "POST", body: { title: "Untitled document" } });
      router.push(`/docs/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setCreating(false);
    }
  }

  async function importDoc(file: File | undefined) {
    if (!file) return;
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
    setImporting(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/import", { method: "POST", body });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error?.message ?? `Upload failed (${res.status}).`);
      router.push(`/docs/${data.id}`);
    } catch (e) {
      setError(e instanceof TypeError ? "Can't reach the server. Check your connection." : (e as Error).message);
      setImporting(false);
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Documents</h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right">
            <button
              onClick={() => fileInput.current?.click()}
              disabled={importing}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
            >
              {importing ? "Importing…" : "Import file"}
            </button>
            <p className="mt-1 text-xs text-slate-500">{SUPPORTED_LABEL} · max 1 MB</p>
            <input
              ref={fileInput}
              type="file"
              accept=".txt,.md,.markdown,text/plain,text/markdown"
              className="hidden"
              aria-label="Import a .txt or .md file"
              onChange={(e) => importDoc(e.target.files?.[0])}
            />
          </div>
        <button
          onClick={createDoc}
          disabled={creating}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          {creating ? "Creating…" : "+ New document"}
        </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">
          {error}
        </p>
      )}

      <DocList
        title="My documents"
        docs={lists?.owned}
        empty="You haven't created any documents yet. Start one with “New document”."
      />
      <DocList
        title="Shared with me"
        docs={lists?.shared}
        shared
        empty="Nothing has been shared with you yet. Documents others share with you will appear here."
      />
    </main>
  );
}

function DocList({ title, docs, empty, shared }: { title: string; docs?: DocSummary[]; empty: string; shared?: boolean }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        {title}
        {docs && <span className="ml-2 font-normal normal-case text-slate-400">{docs.length}</span>}
      </h2>
      {!docs ? (
        <div className="h-16 animate-pulse rounded-xl bg-slate-200/60" />
      ) : docs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-slate-500">{empty}</p>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {docs.map((d) => (
            <li key={d.id}>
              <Link href={`/docs/${d.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-slate-900">{d.title}</span>
                  {shared && <span className="text-sm text-slate-500">Owned by {d.ownerName}</span>}
                  {!shared && d.sharedWith.length > 0 && (
                    <span className="text-sm text-indigo-600">Shared with {d.sharedWith.join(", ")}</span>
                  )}
                </span>
                <span className="shrink-0 text-sm text-slate-400" title={new Date(d.updatedAt).toLocaleString()}>
                  Edited {timeAgo(d.updatedAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

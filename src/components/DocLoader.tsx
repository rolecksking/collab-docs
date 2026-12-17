"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import type { DocDetail } from "@/lib/documents";
import { DocEditor } from "./DocEditor";
import { DocSkeleton } from "./DocSkeleton";

/** Loads a document for the current user; shows friendly no-access / not-found states. */
export function DocLoader() {
  const { id } = useParams<{ id: string }>();
  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [loadId, setLoadId] = useState(0);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);

  // Next 16 keeps this page mounted but hidden (React <Activity>) after you leave it, and
  // re-runs this effect when it is shown again. So: every time the document is opened, fetch it
  // fresh, and show a skeleton until it arrives. The editor (and its autosaver) is only created
  // from fresh data, so a stale or empty copy can never be shown or saved over the document.
  useEffect(() => {
    let live = true;
    api<DocDetail>(`/api/documents/${id}`)
      .then((d) => {
        if (!live) return;
        setDoc(d);
        setLoadId((n) => n + 1);
      })
      .catch((e: ApiError) => live && setError({ status: e.status, message: e.message }));
    return () => {
      // Hidden or switching documents: drop the old copy so it is never shown again.
      live = false;
      setDoc(null);
      setError(null);
    };
  }, [id]);

  if (error) {
    return (
      <main className="mx-auto w-full max-w-xl px-6 py-20 text-center">
        <p className="text-5xl" aria-hidden>
          {error.status === 403 ? "🔒" : "📄"}
        </p>
        <h1 className="mt-4 text-xl font-semibold">{error.status === 403 ? "No access" : "Can't open this document"}</h1>
        <p className="mt-2 text-slate-600">{error.message}</p>
        {error.status === 403 && <p className="mt-1 text-sm text-slate-500">Tip: switch user in the header to try another account.</p>}
        <Link href="/" className="mt-6 inline-block text-indigo-600 hover:underline">
          ← Back to documents
        </Link>
      </main>
    );
  }

  if (!doc) return <DocSkeleton />;
  return <DocEditor key={`${doc.id}:${loadId}`} doc={doc} />;
}

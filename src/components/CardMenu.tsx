"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";

type Props = { id: string; title: string; isOwner: boolean; onChanged: () => void };

/** "⋯" menu on a document card: Rename (owner + editors), Share and Delete (owner only). */
export function CardMenu({ id, title, isOwner, onChanged }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<null | "rename" | "delete">(null);
  const [name, setName] = useState(title);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open && !dialog) return;
    const outside = (e: MouseEvent) => open && !wrap.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (!busy) setDialog(null);
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open, dialog, busy]);

  function openDialog(kind: "rename" | "delete") {
    setOpen(false);
    setError("");
    setName(title);
    setDialog(kind);
  }

  async function rename(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Title can't be empty.");
    setBusy(true);
    try {
      await api(`/api/documents/${id}`, { method: "PATCH", body: { title: name.trim() } });
      setDialog(null);
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/api/documents/${id}`, { method: "DELETE" });
      setDialog(null);
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const item = "block w-full px-3 py-2 text-left text-sm hover:bg-slate-100 focus:bg-slate-100 focus:outline-none";

  return (
    <div ref={wrap} className="absolute right-2 top-2">
      <button
        type="button"
        aria-label={`Actions for ${title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="focus-ring flex h-8 w-8 items-center justify-center rounded-md text-lg leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        ⋯
      </button>
      {open && (
        <div role="menu" aria-label={`Actions for ${title}`} className="absolute right-0 z-20 mt-1 w-36 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          <button role="menuitem" className={item} onClick={() => openDialog("rename")}>
            Rename
          </button>
          {isOwner && (
            <>
              <button role="menuitem" className={item} onClick={() => router.push(`/docs/${id}#share`)}>
                Share
              </button>
              <button role="menuitem" className={`${item} text-red-600`} onClick={() => openDialog("delete")}>
                Delete
              </button>
            </>
          )}
        </div>
      )}

      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && !busy && setDialog(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby={`dlg-${id}`} className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            {dialog === "rename" ? (
              <form onSubmit={rename}>
                <h2 id={`dlg-${id}`} className="text-base font-semibold">
                  Rename document
                </h2>
                <input
                  aria-label="New title"
                  autoFocus
                  value={name}
                  maxLength={200}
                  onChange={(e) => setName(e.target.value)}
                  className="focus-ring mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
                <div className="mt-4 flex justify-end gap-2">
                  <button type="button" onClick={() => setDialog(null)} className="focus-ring rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">
                    Cancel
                  </button>
                  <button disabled={busy} className="focus-ring rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
                    {busy ? "Saving…" : "Save"}
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <h2 id={`dlg-${id}`} className="text-base font-semibold">
                  Delete document?
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  “{title}” will be deleted for everyone it&apos;s shared with. This can&apos;t be undone.
                </p>
                {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
                <div className="mt-4 flex justify-end gap-2">
                  <button autoFocus type="button" onClick={() => setDialog(null)} className="focus-ring rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">
                    Cancel
                  </button>
                  <button type="button" disabled={busy} onClick={remove} className="focus-ring rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
                    {busy ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

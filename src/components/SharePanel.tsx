"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import { Avatar } from "./Avatar";

type User = { id: string; name: string; email: string };
type Person = { id: string; name: string };

/** Owner-only. The server enforces the same rules (owner-only, no self/duplicate shares). */
export function SharePanel({ docId, ownerId, initial }: { docId: string; ownerId: string; initial: Person[] }) {
  const [users, setUsers] = useState<User[]>([]);
  const [shared, setShared] = useState<Person[]>(initial);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const panel = useRef<HTMLElement>(null);

  // Opened from a card's "Share" action (/docs/<id>#share): bring the panel into view and focus it.
  useEffect(() => {
    if (window.location.hash !== "#share" || !panel.current) return;
    panel.current.scrollIntoView({ block: "center" });
    panel.current.focus();
  }, []);

  useEffect(() => {
    api<{ users: User[] }>("/api/session")
      .then((d) => setUsers(d.users))
      .catch(() => setNotice({ kind: "error", text: "Couldn't load the user list." }));
  }, []);

  useEffect(() => {
    if (notice?.kind !== "ok") return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const available = users.filter((u) => u.id !== ownerId && !shared.some((s) => s.id === u.id));
  const selected = picked.filter((id) => available.some((u) => u.id === id));
  const names = (ids: string[]) => new Intl.ListFormat("en", { type: "conjunction" }).format(ids.map((id) => users.find((u) => u.id === id)?.name ?? id));

  // Share with everyone ticked in one action. Each person goes through the same server route and
  // checks (owner only, no duplicates, not yourself); if some fail, say who did and didn't get access.
  async function share() {
    if (selected.length === 0) return;
    setBusy(true);
    const results = await Promise.allSettled(
      selected.map((userId) => api(`/api/documents/${docId}/shares`, { method: "POST", body: { userId } })),
    );
    const ok = selected.filter((_, i) => results[i].status === "fulfilled");
    const failed = selected
      .map((id, i) => ({ id, r: results[i] }))
      .filter((x): x is { id: string; r: PromiseRejectedResult } => x.r.status === "rejected");
    setShared((s) =>
      [...s, ...ok.map((id) => ({ id, name: users.find((u) => u.id === id)?.name ?? id }))].sort((a, b) => a.name.localeCompare(b.name)),
    );
    setPicked([]);
    if (failed.length === 0) setNotice({ kind: "ok", text: `Shared with ${names(ok)}` });
    else
      setNotice({
        kind: "error",
        text: `${ok.length ? `Shared with ${names(ok)}. ` : ""}Couldn't share with ${failed
          .map((f) => `${names([f.id])} (${(f.r.reason as Error).message.replace(/\.$/, "")})`)
          .join(", ")}.`,
      });
    setBusy(false);
  }

  async function unshare(p: Person) {
    setBusy(true);
    try {
      const r = await api<{ message: string }>(`/api/documents/${docId}/shares`, { method: "DELETE", body: { userId: p.id } });
      setShared((s) => s.filter((x) => x.id !== p.id));
      setNotice({ kind: "ok", text: r.message });
    } catch (e) {
      setNotice({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section ref={panel} id="share" tabIndex={-1} aria-label="Sharing" className="focus-ring space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm focus:ring-2 focus:ring-indigo-300">
      <div>
        <h2 className="font-semibold">Share</h2>
        <p className="text-xs text-slate-500">People you share with can view and edit. Only you can share or delete.</p>
      </div>

      {users.length === 0 ? (
        <div className="h-9 animate-pulse rounded-md bg-slate-100" />
      ) : available.length === 0 ? (
        <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600 ring-1 ring-slate-200">
          Shared with everyone available. Remove someone below to change access.
        </p>
      ) : (
        <fieldset className="space-y-2" disabled={busy}>
          <legend className="text-xs font-medium uppercase tracking-wide text-slate-500">Add people</legend>
          <ul className="space-y-1">
            {available.map((u) => (
              <li key={u.id}>
                <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-slate-50">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-indigo-600"
                    checked={selected.includes(u.id)}
                    onChange={(e) => setPicked((p) => (e.target.checked ? [...p, u.id] : p.filter((x) => x !== u.id)))}
                  />
                  <Avatar id={u.id} name={u.name} size="sm" />
                  <span className="min-w-0 truncate">
                    {u.name} <span className="text-slate-400">{u.email}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <button
            onClick={share}
            disabled={busy || selected.length === 0}
            className="focus-ring w-full rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? "Sharing…" : selected.length > 1 ? `Share with ${selected.length} people` : "Share"}
          </button>
        </fieldset>
      )}

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">People with access</p>
        <ul className="mt-1 divide-y divide-slate-100 text-sm">
          <li className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2">
              <Avatar id={ownerId} name={users.find((u) => u.id === ownerId)?.name ?? "You"} size="sm" />
              You
            </span>
            <span className="text-xs text-slate-500">Owner</span>
          </li>
          {shared.map((p) => (
            <li key={p.id} className="flex items-center justify-between py-2">
              <span className="flex items-center gap-2">
                <Avatar id={p.id} name={p.name} size="sm" />
                {p.name}
                <span className="text-xs text-slate-400">can edit</span>
              </span>
              <button
                onClick={() => unshare(p)}
                disabled={busy}
                className="focus-ring rounded px-1.5 py-0.5 text-xs text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>

      {notice && (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={`rounded-md px-3 py-2 text-sm ${notice.kind === "ok" ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}
        >
          {notice.kind === "ok" ? "✓ " : ""}
          {notice.text}
        </p>
      )}
    </section>
  );
}

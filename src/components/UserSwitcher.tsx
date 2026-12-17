"use client";

import { useEffect, useState } from "react";
import { Avatar } from "./Avatar";

type User = { id: string; name: string; email: string };

/** Mocked auth: switching sets a cookie; the server checks access for this user on every request. */
export function UserSwitcher() {
  const [users, setUsers] = useState<User[]>([]);
  const [current, setCurrent] = useState<string>("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/session")
      .then((r) => r.json())
      .then((d) => {
        setUsers(d.users ?? []);
        setCurrent(d.user?.id ?? "");
      })
      .catch(() => {});
  }, []);

  async function switchTo(userId: string) {
    setBusy(true);
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    if (res.ok) window.location.reload(); // stay on this page; every view refetches as the new user (e.g. shows "no access")
    else setBusy(false);
  }

  const me = users.find((u) => u.id === current);

  return (
    <div className="flex items-center gap-2 text-sm">
      <span
        title="Demo mode: no real login. Pick a seeded user to test sharing. The server still checks access for the selected user."
        className="hidden rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200 sm:inline"
      >
        Demo users
      </span>
      <label htmlFor="user" className="hidden text-slate-500 md:inline">
        Signed in as
      </label>
      <div className="relative flex items-center">
        {me ? <Avatar id={me.id} name={me.name} /> : <span className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />}
        <select
          id="user"
          aria-label="Signed in as (demo user)"
          value={current}
          disabled={busy || users.length === 0}
          onChange={(e) => switchTo(e.target.value)}
          className="focus-ring ml-1.5 cursor-pointer appearance-none rounded-md border-0 bg-transparent py-1 pl-1 pr-6 font-medium text-slate-800 transition-colors hover:bg-slate-100"
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 20 20" className="pointer-events-none absolute right-1 h-4 w-4 text-slate-400" aria-hidden>
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

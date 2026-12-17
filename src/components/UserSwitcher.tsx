"use client";

import { useEffect, useState } from "react";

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

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor="user" className="text-slate-500">
        Signed in as
      </label>
      <select
        id="user"
        value={current}
        disabled={busy || users.length === 0}
        onChange={(e) => switchTo(e.target.value)}
        className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-800"
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>
      <span
        title="Demo mode: no real login. Pick a seeded user to test sharing. The server still checks access for the selected user."
        className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200"
      >
        Demo users
      </span>
    </div>
  );
}

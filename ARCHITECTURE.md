# Architecture

## What I prioritised, and why

With 4 hours, I put the time into the parts a reviewer can see working and the parts where a bug would matter most:

1. **Access control that is real, not cosmetic.** Every document read and write passes through one server function backed by tested rules. The UI hides controls, but it is never the protection.
2. **An editor that doesn't lose work.** Formatting is stored as structured JSON. Autosave reports every state and retries failures, and it warns before you leave the page with unsaved edits.
3. **A complete, deployed flow before any extras.** Create → edit → share → import went live first. After that came .docx import, polish, drag and drop, and export, each in its own time box.
4. **Evidence.** Unit tests for the logic, an HTTP smoke test for the deployed routes, and browser checks after each deploy.

Cut on purpose: real auth, real-time collaboration, comments and version history (see the README).

## Overview

```
Browser (Next.js client pages)
  Home: lists, import (button / drop zone / page drop)
  Editor: Tiptap + autosave + share panel + export
        │  fetch JSON  (cookie uid=alice|bob|carol)
        ▼
Next.js API routes (Vercel serverless)
  /api/session  /api/documents  /api/documents/[id]  /api/documents/[id]/shares  /api/import
        │  Zod validation → authorize(user, doc, action) → plain SQL
        ▼
Neon Postgres: users, documents(content jsonb), shares
```

- **Stack:** Next.js 16 (App Router) + TypeScript, Tailwind, Tiptap v3, Neon Postgres (`@neondatabase/serverless`, plain SQL), Zod, Vitest. Hosted on Vercel.
- **Pages are client components that call the API routes.** Next 16's Cache Components setting blocks prerendering when a server component reads cookies. Keeping all cookie and database reads in API routes avoided that, and it gives one tested surface. The document page is a thin server wrapper with `<Suspense>` around a client loader.

## Data model ([db/schema.sql](db/schema.sql))

| Table | Columns | Notes |
|-------|---------|-------|
| `users` | id, name, email | Seeded: alice, bob, carol |
| `documents` | id (uuid), owner_id, title, content (jsonb), created_at, updated_at | The database also rejects an empty or over-long title (CHECK constraint) |
| `shares` | document_id, user_id, created_at | Primary key (document, user), so a share can't be duplicated. Deleted together with their document |

Content is stored as **Tiptap JSON**, not HTML, so formatting survives round trips exactly. It is also safe to render (no stored HTML) and easy to convert in pure functions (import and export).

## Access control

- [`src/lib/access.ts`](src/lib/access.ts) holds pure rules: `roleFor(user, doc)` returns `owner`, `editor` or nothing; `can(role, action)` covers read, write, share and delete. Owners can do all four; editors can read and write. These rules have unit tests.
- [`src/lib/documents.ts`](src/lib/documents.ts): every single-document operation calls `authorize(userId, docId, action)` first. A user without access gets **403** ("ask the owner to share it"), a missing document gets **404**, and bad input gets **400**.
- Lists are built per user in SQL: owned documents, plus documents shared with the user. Only the owner sees who else has access.
- **Identity is mocked:** an httpOnly cookie set by the "Signed in as" switcher and checked against `users`. Anyone can change it. That's acceptable for the demo and stated in the UI and README. Swapping in real auth changes only `currentUser()`.

## Editing and saving

- Tiptap with StarterKit. Toolbar: a Style dropdown (Normal / H1 / H2), bold, italic, underline and lists. The active state comes from `useEditorState`.
- **Next 16 keeps the previous page mounted but hidden** (React `<Activity>`) after you navigate away. Component state survives, and effects re-run when the page is shown again. The home page therefore resets its "New document" and import buttons in that effect. Both actions go through a run-once gate ([`once.ts`](src/lib/once.ts), unit-tested), so a double click can't create two documents. QA caught this as a stuck "Creating…" button.
- **The same behaviour caused a data-loss bug, also caught by manual QA.** Reopening a document showed the copy loaded the first time (empty for a new document), and the autosaver had been disposed and was then reused. Now:
  - the document page fetches fresh data (`no-store`) every time it is shown, with a skeleton until it arrives;
  - it drops its copy when hidden, and builds a new editor and a new autosaver only from fresh data;
  - a closed autosaver sends any pending edits immediately and then accepts no more.
  
  A browser test covers reopen via the back link, browser Back and Forward, and leaving within the 1-second debounce. It fails on the old code.
- [`src/lib/autosave.ts`](src/lib/autosave.ts) is a small, framework-free module with unit tests:
  - 1 s debounce;
  - edits made during a save are kept and saved next;
  - network and 5xx errors are retried with back-off (2 s → 10 s);
  - 4xx errors stop retrying but keep the unsaved edits and show why;
  - pending edits are saved when the tab is hidden or the editor closes, and the browser warns before you close the page with unsaved edits.
- Concurrent edits: the last write wins (no real-time sync, by design).

## Import and export

- **.txt / .md** ([`import.ts`](src/lib/import.ts)): strict checks (allowed extensions, at most 1 MB, valid UTF-8, no binary content), then a pure conversion to Tiptap JSON (Markdown via the `marked` lexer).
- **.docx** ([`docx.ts`](src/lib/docx.ts)): mammoth → HTML (underline kept), then a DOM-free walk (`node-html-parser`) to Tiptap JSON. mammoth's own Markdown output is deprecated and drops underline, so it wasn't used.
- Imports always create a **new document** owned by the uploader and pass the same content-size check as saves.
- **Export** ([`export.ts`](src/lib/export.ts)): a pure Tiptap JSON → Markdown function, unit-tested with a round trip through the importer. PDF uses the browser's print dialog with a print stylesheet that hides the header, toolbar and share panel. No server-side PDF dependency.

## Validation and errors

- Zod checks every input: titles (trimmed, 1–200 characters), content (a Tiptap doc, at most 500 KB), IDs (uuid) and share targets (an existing user other than the owner, not already shared).
- One `handle()` wrapper turns errors into JSON `{error}` responses with the right status code. The UI shows these messages inline. Nothing fails silently.

## Testing

| Layer | What | Where |
|-------|------|-------|
| Unit (35) | Access rules, the run-once create gate, autosave, .txt/.md/.docx import and validation, Markdown export | `src/lib/*.test.ts`, `npm test` |
| HTTP (37) | Every role × action, share lifecycle, upload validation, against local or live | `scripts/smoke.sh` |
| Browser | Editor, autosave offline/online, sharing as each user, import, drag and drop, export, print, phone width, keyboard focus | Playwright scripts run against the live site (not committed) |

## Known limitations

- Mocked identity; one shared database on the live demo.
- Last write wins on concurrent edits.
- .docx and .md lose images and tables; headings below H2 become H2.
- No pagination on the document lists (fine for demo volumes).

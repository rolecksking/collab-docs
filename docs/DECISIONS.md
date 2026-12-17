# Decision log

Decision · options considered · why. "King" means the decision was King's; the reason is recorded only where King gave one.

| # | Decision | Options considered | Why |
|---|----------|--------------------|-----|
| 1 | Next.js + TypeScript on Vercel | (King's decision) | Ask King. One repo holds the UI and API; deploys with one command |
| 2 | Tiptap editor, content stored as Tiptap JSON | (King's decision) | King: "so formatting survives" |
| 3 | Postgres on Neon via Vercel Storage | SQLite, local files, Neon (King's decision) | King: SQLite and local files "don't persist on Vercel"; Neon is free |
| 4 | No real auth: 3 seeded users plus a "Signed in as" switcher, stated in the UI and README | Real auth, a lightweight login, mocked users (King's decision) | King: "Brief allows mocked users" |
| 5 | Shared users can edit the content and title; only the owner can share, unshare or delete | View-only sharing; full edit for shared users (King's decision) | Ask King |
| 6 | Access checked on the server for every document read and write, through one function | UI-only hiding (rejected by King) | The brief asks for "working logic"; one function is easy to unit-test |
| 7 | Plain SQL through `@neondatabase/serverless`, with Zod for inputs | Drizzle or Prisma ORM | 3 tables: an ORM adds setup and migration tooling the app doesn't need in a 4-hour box. Trade-off: no generated schema types |
| 8 | Current user stored in a cookie set by the switcher; the server checks it against `users` | Header, query param | Cookies are sent automatically to API routes and server components. Spoofable by design (mocked auth), as stated in the README |
| 9 | Uploads: .txt and .md only, max 1 MB | Include .docx (King: stretch only) | Vercel's ~4.5 MB body limit; text files are small |
| 10 | Concurrent edits: last write wins | Optimistic locking, real-time sync | Real-time collaboration is out of scope (King); documented |
| 11 | Git author set to King's GitHub noreply email | The machine's placeholder email | In the practice run, Vercel blocked deploys from the placeholder email |
| 12 | Pages are client components that call the API routes; only API routes read the user cookie | Server components reading cookies | Next 16 with Cache Components requires a Suspense boundary around any server component that reads cookies (per the bundled docs). The API-first approach is simpler and keeps all access checks in one layer |
| 13 | Errors: 403 for "no access" (with a "ask the owner" message), 404 for missing docs, 400 for validation | 404 for everything (hides whether a doc exists) | 403 makes the sharing model visible to reviewers; hiding existence matters less with mocked users |
| 14 | `scripts/smoke.sh`: 23 HTTP checks (every role × action, validation, full share lifecycle) runnable against local or live | Only unit tests | Unit tests cover the rules; the smoke test proves the routes actually use them, against the real database |
| 15 | Switching user reloads the current page | Redirect home | Switching to Carol on Alice's doc immediately shows "no access", demonstrating the server-side check |
| 16 | Autosave as a small tested module (`lib/autosave.ts`): 1 s debounce, keeps edits made mid-save, retries network/5xx errors with backoff (2 s, 4 s … 10 s max), stops on 4xx but keeps the unsaved patch; "Saving… / Saved / Couldn't save, retrying… / Not saved" states; warns before leaving with unsaved changes | Save button only; debounce inside the component | King: "Never lose typing silently". A plain module is unit-testable with fake timers |
| 17 | New documents start as "Untitled document" and open straight in the editor | Ask for a title first (modal) | One click to start writing; renaming is inline. Empty titles are still rejected (client and server) |
| 18 | The document page is a server wrapper with `<Suspense>` around a client loader | A client page using `useParams` directly | Next 16 flagged `useParams()` outside Suspense as blocking prerender (found via the dev overlay) |
| 19 | Toolbar active state via Tiptap `useEditorState` | Re-render the editor on every transaction | Recommended Tiptap v3 pattern: re-renders only when the active formatting changes |
| 20 | Share panel beside the editor, owner only: a picker excluding the owner and existing shares, an "everyone available" message when none remain, a people-with-access list with Remove, and confirmations | Share dialog / modal | Always visible to the owner; fewer clicks. The server enforces the same rules independently |
| 21 | Sharing twice or unsharing a non-member returns 400 with a message (was a silent no-op) | Idempotent 200 | King: "Don't allow sharing … twice"; an explicit error is clearer for API users and tests |
| 22 | Owned docs on the home page list who they're shared with; shared docs never reveal the other people they're shared with | Show everyone to everyone | Only the owner manages sharing, so only the owner needs the list |
| 23 | Upload = import .txt/.md as a **new document** owned by the uploader; title from the first `# H1`, else the file name | Attach a file to a doc; import into an existing draft | King's scope. The most product-relevant option: turns existing notes into editable, shareable docs |
| 24 | Markdown → Tiptap JSON via the `marked` lexer plus a small mapping I wrote (`lib/import.ts`); no DOM | Tiptap's HTML parser on the server (needs a DOM shim); `@tiptap/markdown` | Pure function: easy to unit-test and runs in serverless with no browser APIs. H3+ headings map to H2 so they stay editable with the toolbar |
| 25 | Upload validation on both sides: extension allow-list, non-empty, ≤1 MB, valid UTF-8, no NUL bytes (binary); content passes the same Zod size cap as saves | Extension check only | A renamed binary file or a huge paste shouldn't create a broken doc |
| 26 | Upload constants live in `lib/upload-rules.ts` (no imports) | Import them from `lib/import.ts` | The home page is a client component; importing `import.ts` would ship the Markdown parser to the browser |
| 27 | `samples/` holds a .md and a .txt for reviewers, also used by the smoke test | Ask reviewers to bring their own | Faster review; one source of truth for the test |
| 28 | .docx import (stretch, approved by King after .txt/.md shipped): mammoth `convertToHtml` (with `u => u` so underline survives), then a DOM-free walk (`node-html-parser`) to Tiptap JSON | mammoth `convertToMarkdown` → reuse the Markdown importer | mammoth's Markdown output is **deprecated** (its README) and drops underline. Not kept: images, table layout (rows flattened to text), fonts and colours. Stated in the README |
| 29 | Test fixture `samples/quarterly-report.docx` generated as real WordprocessingML (headings, bold/italic/underline, bullet + numbered lists) | No .docx test | Tests run against a real Word file structure, not hand-written HTML only |

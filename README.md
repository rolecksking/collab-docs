# Collab Docs

A lightweight collaborative document editor, inspired by Google Docs. You can create, format, rename and share documents. Text files can be imported as documents, and any document can be exported.

- **Live:** https://collab-docs-king.vercel.app
- **Repo:** https://github.com/rolecksking/collab-docs
- More detail: [ARCHITECTURE.md](ARCHITECTURE.md) · [AI_WORKFLOW.md](AI_WORKFLOW.md) · [SUBMISSION.md](SUBMISSION.md) · [decision log](docs/DECISIONS.md) · [prompt log](docs/PROMPT_LOG.md)

![Editor](docs/screenshots/2-editor-owner-share-panel.png)

## Demo users (mocked sign-in)

There is no real login. Three seeded users exist, and you pick one with the **"Signed in as"** switcher in the top-right corner. The choice is stored in a cookie, and the server checks it on every request.

| User | Email | Seeded data |
|------|-------|-------------|
| Alice | alice@example.com | Owns "Welcome (shared with Bob)" |
| Bob | bob@example.com | Has the Welcome document in "Shared with me" |
| Carol | carol@example.com | Has no access to the Welcome document |

### How to test sharing (2 minutes)

1. As **Alice**, open "Welcome (shared with Bob)". You'll see the Share panel and "People with access: Bob · can edit".
2. Switch to **Bob**. On the home page the document is under **Shared with me**, labelled "Owned by Alice". Open it and edit the text or title. The page says "Shared with you · can edit", and there is no Share panel or Delete button.
3. Switch to **Carol** while the document is open. The page reloads and shows **"No access"**, because the server refuses the request.
4. Switch back to Alice and share the document with Carol, or remove Bob, then switch users again to see the change. You can tick several people and share with them in one go.

> **The live demo uses one shared database.** Documents that reviewers create, and their sharing changes, are visible to everyone else who uses the demo. That's fine for a demo. In production each person would have a real account and see only their own documents and the ones shared with them.

## Features

- **Documents:** create, rename, edit, delete (owner only), reopen. Each document card has a **⋯ menu**: Rename (owner and shared users), plus Share and Delete for the owner. Delete asks for confirmation in the app. Lists are ordered newest first, with owner and "Edited 5 min ago". Every time you open a document, its content is fetched fresh from the server.
- **Rich text (Tiptap):** a **Style** dropdown (Normal text / Heading 1 / Heading 2) that shows the current style, plus bold, italic, underline, bulleted and numbered lists. Active formats are highlighted, and tooltips show the shortcuts (Ctrl+B; Ctrl+Alt+0/1/2 for styles). Long titles wrap onto several lines.
- **Autosave:** saves 1 second after you stop typing. The status reads "Saving… / Saved / Couldn't save, retrying…". If saving fails, it retries with back-off and never drops edits silently, and it warns you before you leave the page with unsaved changes.
- **Sharing:** the owner ticks one or more people and shares with all of them in one action. If a share fails, the message says who got access and who didn't. The owner can also remove access. Shared users can edit the content and title; only the owner can share, unshare or delete. **Every read and write is checked on the server.** The home page separates "My documents" from "Shared with me".
- **Import:** upload button, drop zone, or drop a file anywhere on the home page. Each file becomes a new document.
- **Export:** Markdown (.md download) or PDF (through the browser's print dialog, which prints only the page).
- **Validation:** empty or over-long titles, wrong file types, empty, binary or oversized files, missing access, and unknown documents all get a clear message.

## Supported uploads

| Type | Kept | Not kept |
|------|------|----------|
| `.txt` | Paragraphs (separated by blank lines) and line breaks | — |
| `.md` / `.markdown` | Headings (H3 and below become H2), bold, italic, strikethrough, inline code, links, bulleted and numbered lists, quotes, code blocks | Images, tables, raw HTML |
| `.docx` | Headings, bold, italic, underline, links, bulleted and numbered lists (including nested ones), quotes | Images, table layout (rows become text lines), fonts, colours, comments |

The limit is **1 MB per file**. Other types are rejected with a message. The title comes from the first level-1 heading, or from the file name if there isn't one. Sample files are in [`samples/`](samples).

## Run it locally

Requirements: Node 20.9 or later, and a Postgres database (Neon was used here).

```bash
npm install
# Put DATABASE_URL in .env.local, or run `vercel env pull .env.local` in a linked project
node --env-file=.env.local scripts/setup-db.mjs   # creates the tables and seeds Alice, Bob, Carol and the Welcome doc (safe to re-run)
npm run dev                                       # http://localhost:3000
```

Secrets live only in environment variables (`.env.local` is git-ignored). Note that `vercel env pull` connects you to the **same** database as the live site.

## Tests

```bash
npm test                                                 # 35 unit tests (Vitest)
bash scripts/smoke.sh http://localhost:3000              # 37 HTTP checks against a running app
bash scripts/smoke.sh https://collab-docs-king.vercel.app
```

- **Unit tests:** access rules for each role and action; the "New document" gate (a double click creates exactly one document, and the button resets when you return home); autosave (debounce, retry, stop on 4xx, edits made during a save); .txt/.md import and validation; .docx import, including a real .docx fixture; Markdown export, including a round trip through the importer.
- **Smoke test:** every role × action on a real document, the full lifecycle (create → share → shared user edits → unshare → blocked → delete), and the upload validation. It cleans up after itself.

Browser checks (Playwright) were also run against the live site after each deploy; see [AI_WORKFLOW.md](AI_WORKFLOW.md).

## Project layout

```
src/app/            pages (home, /docs/[id]) and API routes (/api/documents, /shares, /import, /session)
src/components/     editor, toolbar, share panel, export menu, user switcher
src/lib/            access rules, data access, validation, autosave, import (.txt/.md/.docx), export
db/schema.sql       tables: users, documents, shares
scripts/            setup-db.mjs (schema + seed), smoke.sh (HTTP checks)
docs/               decision log, prompt log, screenshots
```

## Out of scope (deliberately)

- **Real-time collaboration.** Two people editing the same document at once: the last save wins.
- **Real authentication.** The user switcher is a mock, and the cookie can be changed by anyone.
- **Comments.**
- **Version history.**
- View-only sharing (every shared user can edit), tables.

### Deliberately left out

| Left out | Why |
|----------|-----|
| Font family and size controls | Headings cover the brief's "text size variation". |
| Title styling | A fixed, clear title style is a design choice. |
| Paragraph alignment | Lower priority than core editing and sharing. |
| PDF import | PDFs don't store document structure (paragraphs, headings), so imports come out messy, and scanned PDFs have no text. Next step: pdf.js text extraction with layout cleanup. |
| Image upload | Documents are text-only in this version. |

## What I'd build next

1. **Version history:** save a snapshot on each save (or every few minutes), list versions, preview one, and restore it.
2. **Real auth** (magic link or OAuth), with per-user data on the live site instead of one shared demo database.
3. **Edit conflicts:** check `updated_at` on save and warn "someone else changed this". Later, real-time editing with Yjs.
4. **Roles:** "can view" in addition to "can edit", and sharing by email.
5. **CI:** run the unit tests, the smoke test and the browser checks on every pull request against a preview deployment.
6. **PDF import:** pdf.js text extraction with layout cleanup.
7. **The other items left out above:** font family and size, title styling, paragraph alignment, and image upload.

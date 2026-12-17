# Submission: Collab Docs (AI-Native Full Stack Developer assessment)

## Summary

- A lightweight Google-Docs-style editor: rich text with autosave, owner/editor sharing checked on the server, .txt/.md/.docx import, and Markdown/PDF export.
- **Live:** https://collab-docs-king.vercel.app (demo users Alice, Bob and Carol; switch with "Signed in as")
- **Repo:** https://github.com/rolecksking/collab-docs
- **Decision 1:** every read and write goes through one server-side `authorize()` with unit-tested rules. The UI never decides access.
- **Decision 2:** mocked sign-in (3 seeded users) instead of real auth, to spend the time on the editor, sharing and tests.

## What's included

| Item | Where |
|------|-------|
| Source code | The repo above (also in the Drive folder) |
| README (setup and run, demo users, how to test sharing, uploads, out of scope, what's next) | [README.md](README.md) |
| Architecture note | [ARCHITECTURE.md](ARCHITECTURE.md) |
| AI workflow note | [AI_WORKFLOW.md](AI_WORKFLOW.md) |
| Prompt log (every prompt, word for word) | [docs/PROMPT_LOG.md](docs/PROMPT_LOG.md) |
| Decision log (35 decisions, options and reasons) | [docs/DECISIONS.md](docs/DECISIONS.md) |
| This file | SUBMISSION.md |
| Live URL | https://collab-docs-king.vercel.app |
| Walkthrough video link | [VIDEO_URL.txt](VIDEO_URL.txt) |
| Screenshots (6) | [docs/screenshots/](docs/screenshots) |
| Sample upload files (.md, .txt, .docx) | [samples/](samples) |
| Tests | `src/lib/*.test.ts` (35 unit tests), `scripts/smoke.sh` (37 HTTP checks) |

## Approach

1. Deploy a "hello world" first, then build in thin steps: data model and access → editor and autosave → sharing → upload → .docx. Each step was tested, deployed and reviewed before the next.
2. Business rules (access, autosave, import, export) are written as pure functions so they can be unit-tested. The API routes stay thin.
3. Extras were added only once the core was live, each with a time box: UI polish, drag and drop, export.
4. Code freeze at 11:25, a full live test, and docs. Then one round of QA fixes from my testing and a second reviewer's pass (a stuck "Creating…" button that could cause a double create, a Style dropdown, wrapping titles, a database clean-up). Then a second QA round: a **data-loss bug** (reopening a document showed an old, empty copy that autosave could save over the real content), plus a card menu and sharing with several people at once. Final code freeze at 12:11.

## How I used AI

Claude Code built the app under my rules and decisions; I used Claude (chat) for planning and review. Details are in [AI_WORKFLOW.md](AI_WORKFLOW.md), and every prompt is in [docs/PROMPT_LOG.md](docs/PROMPT_LOG.md).

## What works (tested on the live site)

- Create, rename, edit, delete and reopen documents. Formatting: a Style dropdown (Normal text / Heading 1 / Heading 2), bold, italic, underline, bulleted and numbered lists. Long titles wrap.
- "New document" runs exactly once per click, even on a double click, and resets when you return home.
- Autosave with visible status, retry when offline, and a warning before leaving with unsaved changes.
- Sharing:
  - the owner shares with one or several people in one action (or removes access); partial failures say who did and didn't get access;
  - shared users can edit but can't share or delete;
  - people without access get "No access";
  - "My documents" and "Shared with me" are separate lists.
- Import .txt, .md and .docx (button, drop zone or drop anywhere on the page). Bad, empty, binary and oversized files get clear errors.
- Export to Markdown and to PDF (print dialog).
- Card ⋯ menu: Rename (owner and shared users), Share (opens the document with the Share panel focused), Delete (in-app confirmation; owner only).
- Reopening a document always shows its latest saved content (fixed a data-loss bug, see below).
- Results: 35/35 unit tests, 37/37 HTTP checks, and browser checks for every role, import, export, print, phone width and keyboard focus.

## What's incomplete

- **Sign-in is mocked.** Anyone can pick any user, and the live demo uses one shared database, so reviewers see each other's documents.
- **No real-time collaboration.** Concurrent edits: the last save wins.
- No comments, no version history, no view-only role.
- Delete inside the editor still uses the browser's confirm box; the card menu uses an in-app dialog.
- Deliberately left out (reasons in the README): font family and size, title styling, paragraph alignment, image upload, PDF import.
- Import drops images and tables; headings below H2 become H2.
- The Playwright browser checks were run from a scratch folder and **aren't committed to the repo**.

## Trade-offs

- **Plain SQL instead of an ORM:** three tables didn't justify the setup. The cost is no generated types for queries.
- **Client pages calling API routes:** one tested access path, and it avoids Next 16 prerender issues with cookies. The cost is a loading skeleton before content appears.
- **Print-to-PDF instead of server-side PDF:** no extra dependency and fonts are kept. The user has to choose "Save as PDF" in the print dialog.
- **Last write wins:** simple and predictable. Real-time sync was out of scope for 4 hours.

## What I'd do next (2–4 more hours)

1. **Version history:** a snapshot per save (throttled), a list of versions, preview and restore. About 1.5 h.
2. **Conflict warning:** send `updated_at` with each save, and on a mismatch show "This document changed elsewhere, reload or overwrite". About 45 min.
3. **Real auth** (magic link) and per-user data. About 1–1.5 h.
4. **"Can view" role,** and **CI** that runs the unit tests, smoke test and browser checks on every pull request.
5. Then the deliberately left-out items: PDF import (pdf.js with layout cleanup), paragraph alignment, image upload, and font controls.

## Walkthrough video (order)

1. Home page and switching users (Alice / Bob / Carol), then create a document and format it (bold, headings, lists).
2. Upload or drag and drop a sample file.
3. Share it with Bob, switch to Bob and edit, then switch to Carol and see "No access".
4. Export to Markdown and PDF.
5. Close with the scope cuts and the AI workflow (prompt log and decision log).

## How to run it

```bash
npm install
# DATABASE_URL in .env.local (or: vercel env pull .env.local)
node --env-file=.env.local scripts/setup-db.mjs
npm run dev        # http://localhost:3000
npm test           # unit tests
bash scripts/smoke.sh http://localhost:3000
```

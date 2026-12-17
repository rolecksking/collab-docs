# Submission: Collab Docs (AI-Native Full Stack Developer assessment)

## Summary

- A lightweight Google-Docs-style editor: rich text with autosave, owner/editor sharing checked on the server, .txt/.md/.docx import, and Markdown/PDF export.
- **Live:** https://collab-docs-king.vercel.app (demo users Alice, Bob and Carol; switch with "Signed in as") · **Repo:** https://github.com/rolecksking/collab-docs
- **Decision 1:** every read and write goes through one server-side `authorize()` with unit-tested rules. The UI never decides access.
- **Decision 2:** mocked sign-in (3 seeded users) instead of real auth, to spend the time on the editor, sharing and tests.

## Links

- **Live URL:** https://collab-docs-king.vercel.app
- **Repo:** https://github.com/rolecksking/collab-docs (branch `master`)
- **Google Drive folder:** DRIVE_LINK_HERE
- **Walkthrough video:** see `VIDEO_URL.txt`

## What's included (Google Drive folder)

| File | What it is | In the repo at |
|------|------------|----------------|
| `collab-docs-source.zip` | Full source code (`git archive` of `master`: committed files only, no secrets, no `node_modules`) | — |
| `README.md` | Setup and run, demo users, how to test sharing, supported uploads, deliberately left out, what's next | `README.md` |
| `ARCHITECTURE.md` | Architecture note: what I prioritised and why | `ARCHITECTURE.md` |
| `AI_WORKFLOW.md` | AI workflow note: tools, where AI helped, what I changed or rejected, how I checked | `AI_WORKFLOW.md` |
| `SUBMISSION.md` | This file | `SUBMISSION.md` |
| `PROMPT_LOG.md` | Every prompt, word for word, with what was done and what went wrong | `docs/PROMPT_LOG.md` |
| `DECISIONS.md` | Decision log (47 decisions: options considered and why) | `docs/DECISIONS.md` |
| `screenshots/` | 6 screenshots of the live site (home, editor and share panel, shared user, no access, phone) | `docs/screenshots/` |
| `samples/` | Files to try the upload with: `project-brief.md`, `meeting-notes.txt`, `quarterly-report.docx` | `samples/` |
| `VIDEO_URL.txt` | Link to the walkthrough video | `VIDEO_URL.txt` |

Tests are in the source: `src/lib/*.test.ts` (35 unit tests) and `scripts/smoke.sh` (37 HTTP checks).

## Demo users and how to test sharing

There's no real login. Pick a user with **"Signed in as"** in the top-right corner: **Alice** (alice@example.com), **Bob** (bob@example.com) or **Carol** (carol@example.com).

1. As **Alice**, open "Welcome (shared with Bob)". The Share panel shows Bob with "can edit".
2. Switch to **Bob**. The document is under "Shared with me". He can edit it but has no Share or Delete.
3. Switch to **Carol**. She gets "No access" (refused by the server).
4. As Alice, tick Carol (or several people) and click Share, then switch users again.

The live demo uses one shared database, so documents created by reviewers are visible to other reviewers.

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

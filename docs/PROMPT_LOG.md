# Prompt log

> I also used Claude (chat) for planning and review.
> Prompts lightly edited for spelling only.

Builder: Claude Code (Opus 5.5). Reviewer and decision-maker: King.
Times are Lagos time. **T+0 = 09:55.** Where a pasted document was part of a prompt, it is marked `[… pasted, not reproduced]`.

---

### 1. Before T+0: working rules

<details><summary>Prompt (word for word)</summary>

> I'm doing a timed 4-hour assessment for an "AI-Native Full Stack Developer" role.
> You will build; I will review and make the decisions. The brief is below.
>
> Before writing any code:
> 1. Restate the brief in your own words. List the must-haves, nice-to-haves, and any
>    traps or ambiguities. List assumptions you'd make. Wait for my approval.
> 2. Propose the smallest architecture that fully meets the must-haves
>    (default: Next.js + TypeScript, API routes, Zod validation, deploy on Vercel;
>    Gemini for the LLM). Explain trade-offs in 3-5 lines. Wait for my approval.
> 3. Propose a time plan against 240 minutes, with these checkpoints:
>    - a blank "hello world" deployed live on Vercel within the first 15 minutes
>    - must-haves deployed by about 2h30
>    - last 30 minutes reserved for testing the live link and writing SUBMISSION.md
>
> Working rules:
> - Build in small steps. After each step, run it, test it, and show me the result
>   before moving on.
> - Never mark something done without testing it. Tell me plainly when something fails.
> - Keep secrets in environment variables only. Never commit keys.
> - Keep a decision log in docs/DECISIONS.md (decision, options considered, why).
>
> Prompt log: create docs/PROMPT_LOG.md and update it after every major step.
> For each entry, record:
>   - time
>   - my prompt, word for word (don't rewrite or improve it)
>   - what you did
>   - anything that went wrong, and how it was fixed
>   - decisions I made and why, plus any time I corrected or rejected your suggestion
> Keep entries short. Don't make up entries or reasons; if you don't know why I chose
> something, write "ask King". Note at the top of the log that I also used Claude
> (chat) for planning and review.
>
> At the end, write SUBMISSION.md in Markdown with:
>   Summary (5 lines max: what I built, live link, repo link, top 2 decisions),
>   Approach, How I used AI (link to the prompt log), Trade-offs,
>   What I'd do next, How to run it.
>
> BRIEF: [coming soon]
</details>

- **Did:** checked the tools (Node, GitHub and Vercel logins, a Gemini key from an earlier practice project); saved the rules; asked when the clock starts. No code.
- **Went wrong:** nothing.

### 2. Before T+0: prompt log rule update

<details><summary>Prompt (word for word)</summary>

> Update to the prompt log rules I gave you:
>
> - When you log my prompts, fix only spelling and typing mistakes.
>   Don't change the meaning, add detail, or make my wording sound better.
> - Add this note at the top of docs/PROMPT_LOG.md:
>   "Prompts lightly edited for spelling only."
>
> Everything else in my earlier instructions stays the same.
</details>

- **Did:** updated the saved rules; added the note at the top of this file.

### 3. Before T+0: scope decisions

<details><summary>Prompt (word for word)</summary>

> Here is the brief. My scope decisions — plan within these:
>
> - Stack: Next.js + TypeScript on Vercel.
> - Editor: Tiptap (bold, italic, underline, H1/H2, bullet + numbered lists). Store content as Tiptap JSON so formatting survives.
> - Database: Postgres via Vercel → Storage → Neon (free, one click). No SQLite or local files — they don't persist on Vercel.
> - Users: no real auth. 3 seeded users (Alice, Bob, Carol) with a "Signed in as" switcher in the header. Brief allows mocked users; state this clearly in the UI and README.
> - Sharing: owner shares a doc with another seeded user by picking them from a list. Access is checked on the SERVER for every document read and write, not just hidden in the UI. Home page shows two lists: "My documents" and "Shared with me".
> - Upload: .txt and .md only → creates a new editable document. Show the supported types in the UI. .docx is a stretch goal only.
> - Test: Vitest unit tests for the access-check logic (owner, shared user, stranger) and for .md/.txt import.
> - Validation: reject empty titles, oversized or wrong file types, and missing access, with friendly error messages.
> - Out of scope (state in README): real-time collaboration, real auth, comments, version history, .docx.
>
> Time plan (240 min timer):
> - 0-15: hello world live on Vercel + Neon connected
> - 15-60: data model (users, documents, shares), API routes, seed data, user switcher
> - 60-120: document list + editor: create, rename, edit, autosave/save, reopen
> - 120-150: sharing UI + server-side access checks
> - 150-170: file upload (.txt/.md)
> - 170-185: tests, validation, final deploy
> - 185-205: README.md, ARCHITECTURE.md, AI_WORKFLOW.md, SUBMISSION.md
> - 205-240: I record the Loom walkthrough and build the Drive folder — reserve this; no coding after 205.
>
> Restate the plan briefly and flag any risks before you start. Keep the prompt log going.
</details>

- **Did:** restated the plan (data model, a cookie-based user switcher, one access-check function used by every route, plain SQL via the Neon driver). Flagged risks: Neon needs King's click; the user switcher can be spoofed by design; the plan has no spare time (so tests are written alongside each feature); Tiptap with server rendering; last write wins; a 1 MB upload limit. Asked for the brief text, shared-user permissions and the clock start.
- **Went wrong:** the pasted message held only the scope decisions, not the brief itself, so I asked for it.
- **King's decisions:** the stack, editor, database, mocked users, sharing model, file types, tests, out-of-scope list and time plan were King's choices, made before I was involved. Reasons for the individual choices: ask King (database: "they don't persist on Vercel"; users: "Brief allows mocked users").

### 4. T+0 (09:55; received about 10:06): approval and answers

<details><summary>Prompt (word for word)</summary>

> Approved. Answers:
>
> 1. Brief is pasted below. Note the extra deliverables it requires:
>    - a 3–5 min walkthrough video (I'll record it after minute 205)
>    - everything in one Google Drive folder: source code, README.md,
>      architecture note, AI workflow note, SUBMISSION.md listing exactly
>      what's included, a text file with the video URL
>    - seeded user details in the README so reviewers can test sharing
>    - if anything is partial: what works, what's incomplete, and what
>      I'd build next with 2–4 more hours
>
> 2. Shared users can edit the content and the title. Only the owner can
>    share, unshare or delete. Show this clearly in the UI (e.g. "Shared
>    with you, can edit").
>
> 3. Clock started at 09:55 Lagos time. Use that as T+0.
>
> On point 7: keep AI_WORKFLOW.md short, but it must directly answer
> the brief's four questions (tools used, where AI sped things up, what
> I changed or rejected, how I checked correctness and UX). Link to
> PROMPT_LOG.md for detail.
>
> Go: start the 0–15 hello-world deploy. Tell me when you need me to
> click Neon → Connect.
>
> BRIEF:
> [assessment brief pasted, not reproduced]
</details>

- **Did:** scaffolded Next.js 16 (TypeScript, Tailwind); set the repo's git author to King's GitHub noreply address (in the practice run, Vercel blocked deploys from a placeholder email); deployed hello world with the Vercel CLI.
- **Result:** live at 10:12 (T+17): https://collab-docs-rust-alpha.vercel.app returns 200 with the hello-world page.
- **Went wrong:** the 15-minute checkpoint slipped by about 2 minutes, because the clock had started 11 minutes before the go-ahead reached me.
- **King's decisions:** shared users can edit the content and title; only the owner can share, unshare or delete (why: ask King). AI_WORKFLOW.md stays short and answers the brief's 4 questions.

### 5. ~10:20 (T+25): Neon connected, public repo approved

> Neon connected, yes create the public repo

- **Did:** pulled the Neon database settings into `.env.local` (git-ignored; only variable names were printed); confirmed `DATABASE_URL` exists in Production; created the public repo `rolecksking/collab-docs` and pushed.
- **King's decisions:** connected Neon via Vercel Storage; approved a public repo (why: ask King; King's SUBMISSION summary includes a repo link).

### 6. 10:22–10:26 (T+27–31): data model, API, access checks, user switcher (no new prompt; continuing the approved plan)

- **Did:**
  - Wrote `db/schema.sql` (users, documents with Tiptap JSON content, shares) and `scripts/setup-db.mjs`, which seeds Alice, Bob and Carol plus a demo doc owned by Alice and shared with Bob. Ran it twice to prove it's safe to re-run.
  - Wrote `src/lib/access.ts`, pure rules (owner: read/write/share/delete; shared user: read/write; stranger: nothing), with 4 unit tests.
  - Wrote the data layer: every single-document function goes through `authorize()`.
  - Wrote the API routes for session, documents and shares, with Zod validation and friendly errors.
  - Wrote `scripts/smoke.sh`: 23 HTTP checks covering every role and action, validation, and the full share lifecycle.
  - Added the header switcher with a "Demo users" badge.
- **Tested:** 4/4 unit tests; 23/23 smoke checks locally **and on the live URL**; tsc and lint clean.
- **Went wrong:**
  - `RouteContext` type not found. Fixed by running `next typegen` (Next 16 generates route types).
  - Lint flagged `window.location.href`. Changed to reload the current page, which also shows "no access" immediately after switching user.
- **Decision (Claude, from the Next 16 docs):** client-rendered pages calling the API, because server components that read cookies need Suspense boundaries under Cache Components. See DECISIONS #12.

### 7. ~10:27 (T+32): editor step approved with additions

> Approved, go ahead with 60–120. A few additions while you build it:
>
> - Autosave: debounce about 1 second, and show clear states: "Saving…", "Saved", "Couldn't save, retrying". Never lose typing silently.
> - Home page lists: show the owner's name on shared docs ("Owned by Alice"), plus last-edited time, sorted newest first.
> - Empty states: friendly text when "My documents" or "Shared with me" is empty.
> - Editor toolbar: highlight active buttons (e.g. Bold is lit when the cursor is in bold text).
> - Keep the demo document seeded so reviewers always have something shared to test.
>
> Since we're ahead: if we finish the sharing UI and upload early, the one stretch item I'd consider is .docx import (it's the example in the brief). Not before the core is done and deployed.
>
> Keep the logs updated.

- **Did:**
  - `lib/autosave.ts` with 4 fake-timer unit tests (debounce; edits during a save kept; retry with backoff; stop on 4xx but keep the patch).
  - Home page: "My documents" and "Shared with me", with "Owned by Alice", "Edited 9 minutes ago", newest first, and empty states.
  - Editor: Tiptap toolbar (B/I/U, H1/H2, bullet/numbered lists) with lit active buttons; inline title rename with empty-title validation; autosave states; a warning before leaving with unsaved changes; "Owner" or "Shared with you · can edit · owned by Alice" label; Delete for the owner only; "No access" and "not found" pages.
- **Tested (local and live):**
  - A Playwright browser run:
    - create, format, autosave; reload, and formatting survives (H1, bold, list, underline);
    - **offline mid-edit**: "Couldn't save, retrying…", then back online and "Saved", with the offline text still there after reload;
    - empty-title message; newest first;
    - Bob sees "Owned by Alice", the "can edit" label and no Delete;
    - Carol gets "No access", and her empty states show.
  - 23/23 API smoke checks live; 8/8 unit tests; production build passes.
- **Went wrong:**
  - The Next dev overlay showed "1 Issue": `useParams()` outside `<Suspense>` blocks prerender in Next 16. Fixed with a server page wrapping a client loader in Suspense (DECISIONS #18).
  - While moving that file, my `git mv` failed (the file was untracked) and a follow-on command overwrote the page. I rewrote the two components from the original code and re-ran all tests.
  - The first "empty states" check counted before the list loaded (a test timing bug, not an app bug). Added a wait.
- **King's decisions:** the autosave behaviour and states, list details, empty states, active toolbar buttons, keeping the demo doc, and .docx as the only stretch item, after core plus deploy (why: King: "it's the example in the brief").

### 8. ~10:37 (T+42): sharing step approved with additions

> Approved, go ahead with sharing (120–150). Additions:
>
> - Share panel: if a document is already shared with everyone available, say so instead of showing an empty picker. Don't allow sharing with yourself or sharing twice.
> - After sharing or unsharing, show a short confirmation ("Shared with Bob" / "Bob no longer has access").
> - On the home page, show a small "Shared with Bob" hint on owned docs that are shared.
>
> Then go straight to file upload (.txt/.md → new document). With the time we've gained, add .docx import after that if it's quick (e.g. mammoth), but only once .txt/.md is done, tested and deployed.
>
> Keep the logs updated.

- **Did:**
  - Owner-only Share panel beside the editor: a picker that excludes the owner and existing shares; the message "Shared with everyone available…" when nobody is left; a people-with-access list with Remove; "✓ Shared with Bob" and "Bob no longer has access" confirmations.
  - The server now **rejects** sharing twice and unsharing a non-member (previously a silent success), with new smoke checks.
  - The home list shows "Shared with Bob, Carol" on owned docs.
  - Added a "Start writing…" placeholder and a note for shared users: "Only the owner can change sharing or delete."
- **Tested (live):** 26/26 API checks; the browser sharing flow (share with Bob, then Carol, then the all-shared message; home hint; Bob sees no share panel and edits; Alice sees Bob's edit; remove Carol, then Carol gets "No access"); the editor regression run passed.
- **Went wrong:** my first edit left a no-op `{false && …}` fragment in DocEditor. Caught on review and removed before commit.
- **Ready at 10:43 (T+48)**, against the plan's T+150.
- **King's decisions:** the all-shared message, no self or duplicate shares, confirmations, the home hint; go straight to upload; .docx (mammoth) only after .txt/.md is done, tested and deployed.

### 9. 10:43–10:50 (T+48–55): file upload (.txt/.md), continuing per prompt 8

- **Did:**
  - `lib/import.ts`: validation (allowed extensions, non-empty, ≤1 MB, valid UTF-8, not binary); .txt → paragraphs and line breaks; .md → Tiptap JSON via the `marked` lexer plus my own mapping (headings, bold/italic/code/strike/links, both list types, quotes, code blocks); title from the first H1 or the file name. 13 unit tests.
  - `POST /api/import`. Home page: "Import file" button with ".txt, .md · max 1 MB" shown under it, quick client-side checks, and friendly errors.
  - `samples/` with a .md and a .txt; 8 upload checks in the smoke test (now 34).
- **Tested (live):** 34/34 API checks; the browser import test (PDF rejected with a message; the .md opens with H1/H2, bold, italic, code, both lists and the quote; the .txt keeps 4 paragraphs and 3 line breaks); sharing and editor regressions pass.
- **Went wrong:**
  - The first smoke run failed 5 upload checks. **A bug in my test helper**: it stripped the multipart Content-Type. Confirmed the app works with a direct curl, then fixed the helper.
  - The browser test hit Next's hidden `role="alert"` route announcer. Switched to matching the message text.
  - The dev overlay showed a hydration warning (`caret-color` on the file input). Proved it appears **only when Playwright takes a screenshot** (0 errors without one, 1 with), so it's a test-tool artifact, not an app bug. No app change.
  - On review I moved the upload constants to a dependency-free module, so the Markdown parser isn't shipped to the browser.
- **Ready at 10:50 (T+55)**, against the plan's T+170.

### 10. 10:50–10:57 (T+55–62): .docx import (stretch), per prompt 8

- **Did:**
  - Checked mammoth first: its `convertToMarkdown` is **deprecated** (README) and would drop underline, so I rejected reusing the Markdown importer.
  - Used mammoth `convertToHtml` (with `u => u` so underline is kept), then wrote `lib/docx.ts` to walk that HTML into Tiptap JSON with a DOM-free parser.
  - Generated a real .docx test file (`samples/quarterly-report.docx`).
  - 3 unit tests (the real file; fake/corrupt file rejected; nested lists, links, line breaks, entities). 3 smoke checks.
  - Updated the UI label to ".txt, .md, .docx · max 1 MB".
- **Tested (live):** 37/37 API checks; browser import of the .docx (title from H1, H2, bold, italic, **underline**, both lists); the .md/.txt, sharing and editor regressions pass; 24/24 unit tests; production build passes.
- **Went wrong:** the live screenshot showed the **Share button overflowing the panel** (the dropdown wouldn't shrink). Fixed with `min-w-0`, checked by measuring the button's position against the panel.
- **Not kept from .docx:** images, table layout (rows become text lines), fonts and colours.

### 11. ~10:58 (T+63): alias, UI polish, drag and drop, export, code freeze plan

<details><summary>Prompt (word for word)</summary>

> Good work. Decisions:
>
> 1. Yes to the alias: collab-docs-king.vercel.app (or closest available).
>    Use it everywhere in the docs.
>
> 2. UI polish pass (time-box: 35 minutes). No changes to the API or the
>    database, and nothing that risks working flows.
>
>    Make it look like a real product, not raw:
>    - Header: app name with a small logo mark, user switcher on the right
>      with an avatar circle (initial + colour per user).
>    - Home: documents as cards in a grid (doc icon, title, "Edited 5 min
>      ago", owner or "Shared with Bob"), with hover lift and click to
>      open. Section headers with counts.
>    - Editor: centered white page (max ~800px) with a soft shadow on a
>      light grey background, comfortable line height, clear H1/H2 sizes.
>      Title as a large inline field. Save status as a subtle chip.
>    - Toolbar: sticky, grouped with dividers, tooltips showing shortcuts
>      (Ctrl+B etc.), active buttons highlighted.
>    - Share panel: clean card with avatars for "People with access".
>    - Modern font (Inter), one accent colour, consistent rounded corners
>      and spacing, subtle transitions only.
>    - Visible focus states; works at phone width.
>    - Document name in the browser tab title; a simple favicon.
>
>    Drag and drop import:
>    - A drop zone on the home page: "Drop a .txt, .md or .docx file
>      here, or click to upload" with a file icon. It highlights when a
>      file is dragged over it.
>    - Also accept a file dropped anywhere on the home page.
>    - Same validation and friendly errors as the upload button, an
>      "Importing…" state, then open the new document.
>
>    Re-run all tests and browser checks, deploy, then send me a
>    screenshot of the home page and the editor.
>
> 3. Stretch: an "Export" menu on the editor with:
>    - "Markdown (.md)": downloads the current doc as Markdown (headings,
>      bold, italic, lists preserved), with a unit test.
>    - "PDF": uses the browser's print dialog with a print stylesheet that
>      hides the toolbar, header and share panel, so only the document
>      page prints.
>    Time-box: 25 minutes total. If PDF fights you, ship Markdown only and
>    note it. Version history goes in the README under "What I'd build
>    next".
>
> 4. Code freeze at 11:55 (timer ~120 left). Then a final full test of the
>    live site, then docs:
>    - README.md: setup and run, live link, demo users and how to test
>      sharing, supported upload files, what's out of scope.
>    - ARCHITECTURE.md: what I prioritised and why.
>    - AI_WORKFLOW.md: short, answering the brief's 4 questions, linking
>      to PROMPT_LOG.md.
>    - SUBMISSION.md: listing exactly what's included, plus what works,
>      what's incomplete, and what I'd build next with 2–4 more hours.
>    - VIDEO_URL.txt (placeholder for my Loom link).
>    - A few screenshots in docs/screenshots/.
>    Docs done by 12:45.
>
> Keep the prompt and decision logs updated.
</details>

- **Did (11:03–11:18; polish and export done well inside the 35 + 25 minute boxes):**
  - Alias: `vercel alias set` alone returned **302** (deployment protection, and it wouldn't follow new deploys), so I added it as a **project domain**. https://collab-docs-king.vercel.app returns 200.
  - Polish (UI only, no API or DB changes): Inter; logo mark and SVG favicon; avatars (A rose, B sky, C amber); card grid with hover lift and count badges; centred 800 px page on grey; sticky grouped toolbar with shortcut tooltips; status chip; share card with avatars; a `focus-ring` utility; tab title = document name.
  - Drag and drop: a click-or-drop zone plus whole-page drop, through the same `importDoc` path (same validation, "Importing…", then open).
  - Export: Markdown via a pure `docToMarkdown` (4 tests, including a round trip through the importer); PDF via the print dialog plus a print stylesheet. **PDF did not fight back**, so both shipped.
- **Tested (live, collab-docs-king):** 37/37 API checks; 30/30 unit tests; all browser suites (editor, sharing, upload) plus a new polish suite: drop highlight, dropped file imported, bad drop rejected, tab title, tooltip, .md download content, print media hides header/toolbar/share, no horizontal scroll at 390 px, visible keyboard focus.
- **Went wrong:**
  - **Horizontal scroll at phone width**, caused by an invisible tooltip on the last toolbar button. Found by measuring element bounds; tooltips are now hidden below `sm`.
  - The live screenshot showed **imported docs repeating their title as the first H1**. The importer now drops the opening H1 when it became the title (export adds it back). Unit-tested.
  - **A leftover "Untitled document"** in Alice's list. Local dev and live share one Neon DB, and an earlier browser test run had created it before failing. Deleted via the API; the DB now holds only the seeded demo doc.
  - Browser tests needed updating: the toolbar's accessible names now include shortcuts, and Playwright's strict mode rejected an ambiguous `h2` locator (the sample has two H2s).
- **King's decisions:** the alias; the polish scope and time box (no API/DB changes); drag and drop; export with "Markdown only if PDF fights"; version history listed as next; **code freeze at 11:55**; docs by 12:45.

### 12. ~11:22 (T+87): code freeze, leftover doc, final test, docs

<details><summary>Prompt (word for word)</summary>

> Agreed: freeze the code now.
>
> One check first: Alice's home page shows a second document, "Project brief: Q1 launch". You said only the seeded demo doc remains. Is this intentional seed data? If it's a leftover, remove it; if it's intentional, keep it and mention it in the README.
>
> Then:
> 1. Final full test of the live site at collab-docs-king.vercel.app (all roles, upload, drag and drop, export, phone width).
> 2. Docs as planned. In the README, also note that the live demo uses one shared database, so documents reviewers create are visible to other reviewers. That's fine for a demo, and in production each user would have real accounts.
> 3. In SUBMISSION.md, include a 3–5 line "Walkthrough video" section with the order I'll follow: home and switching users, create and format, upload or drag and drop, share with Bob, switch to Bob and edit, switch to Carol (no access), export, then the scope cuts and the AI workflow.
>
> Target: docs done by 12:15.
</details>

- **Leftover doc (King was right, my earlier claim was wrong):** "Project brief: Q1 launch" was **not** seed data. It came from my screenshot and drag-and-drop runs at 11:14, which happened *after* I'd checked the database. Carol had a second copy. Both deleted (204). My browser scripts for import and drag and drop never deleted what they created.
- **Someone else is testing the live site:** "QA test &lt;script&gt;alert(1)&lt;/script&gt;" (shared with Carol) and "Test Alice document" appeared during my run. Not mine, so I left them. I checked that the script title shows as plain text with no alert in the browser.
- **Final live test (11:25–11:29), code unchanged since 11:19:** 37/37 HTTP checks; 30/30 unit tests; browser suites all clean: editor and autosave (including offline), sharing as Alice, Bob and Carol, upload (.md/.txt/.docx, PDF rejected), drag and drop, bad drop, tab title, tooltips, Markdown download, print, phone width (no overflow), focus ring.
- **Went wrong:** the editor suite timed out waiting for Carol's empty "Shared with me", because the tester had shared a document with her. That was a test assumption, not an app bug, so I relaxed the step and re-ran it: clean. That failed run left one "Q1 plan" document, now deleted. A new snapshot-and-cleanup step deletes only the test's own documents (decision 37).
- **Docs written (11:29–11:31):** README.md (including the shared-database note), ARCHITECTURE.md, AI_WORKFLOW.md, SUBMISSION.md (including the "Walkthrough video" order), VIDEO_URL.txt (placeholder).
- **King's decisions:** freeze now; remove the leftover document; the shared-database note; the video order; docs by 12:15.

### 13. ~11:35 (T+100): QA findings, fix 1–4, then freeze

<details><summary>Prompt (word for word)</summary>

> QA findings from my testing and a second reviewer's pass on the live site.
> Fix only items 1–4, then freeze the code and start the docs.
>
> 1. BUG (must fix): after leaving the editor and returning home, the
>    "+ New document" button stays greyed out showing "Creating…". The
>    state never resets. A reviewer also saw a stray extra "Untitled
>    document" appear after a single click on New document, which is
>    probably the same cause (double create). Fix so:
>    - the button resets whenever the home page is shown;
>    - a double click can't create two documents;
>    - creation runs exactly once.
>    Add a test for this.
>
> 2. UX: replace the H1/H2 buttons with a "Style" dropdown:
>    Normal text / Heading 1 / Heading 2, showing the current style.
>    Keep the keyboard shortcuts.
>
> 3. Long titles are clipped in the editor title field. Let them wrap
>    onto multiple lines. Small CSS fix only.
>
> 4. Clean up the live database: delete the test leftovers
>    ("QA test <script>alert(1)</script>" and any stray
>    "Untitled document"). Keep only the seeded demo data.
>
> Already passed (no action needed): XSS check (a title with a script
> tag renders as plain text), autosave, formatting surviving reload,
> sharing, the shared-user view (no Share or Delete), the no-access
> page, and both exports.
>
> Do NOT add: font family or size controls, title styling, paragraph
> alignment, sharing with several people at once, image upload. In the
> README, list these under "Deliberately left out" with a one-line reason
> each:
> - Font family/size: headings cover the brief's "text size variation".
> - Title styling: a fixed, clear title style is a design choice.
> - Paragraph alignment: lower priority than core editing and sharing.
> - Multi-person sharing: one at a time works for small teams.
> - Image upload: text-only documents in this version.
> Also put them under "What I'd build next", alongside version history.
>
> Re-run all tests and browser checks, deploy, then start the docs.
> Fixes done by 11:55.
</details>

- **Did (11:36–11:44):**
  1. **Root cause** (found in the Next 16 docs): with `cacheComponents`, the home page stays mounted but hidden (React `<Activity>`) when you open a document, so its state survives. `creating` was only reset on error, so it stuck on "Creating…". `disabled` also only takes effect after a re-render, so a fast double click could send two requests. **Fix:** a run-once gate (`lib/once.ts`) for create and import, reset whenever the page is hidden or shown (plus the browser back/forward cache). **Tests:** 3 unit tests, and a browser test: double click → exactly 1 doc; button back to "+ New document" and enabled after the in-app back link *and* browser Back; second create works. **I ran the browser test against the old code: it failed** ("Creating…", disabled), so it catches the bug.
  2. Style dropdown (native select) replaces H1/H2 and shows the current style; Ctrl+Alt+0/1/2 still work (browser-tested).
  3. The title is a growing `<textarea>`. "CSS only" wasn't possible because an `<input>` can't wrap; I kept the change small (`field-sizing: content` plus a 5-line height fallback). Enter doesn't add a newline. A long title goes from 40 to 120 px tall with no clipping, and there's no overflow at phone width.
  4. The live database is cleaned: deleted 6 "Untitled document", "QA test &lt;script&gt;…" and "Test Alice document". Only the seeded Welcome document is left, unchanged since the 09:23 seed and shared with Bob only.
- **Tested (live, after deploy):** 33/33 unit tests; 37/37 HTTP checks; editor, sharing, upload, polish and the new fixes suite are all clean. Each run's own documents are deleted afterwards, and the database holds only the seed. Screenshots retaken with the new toolbar.
- **Went wrong:** my first versions of the new browser test had bugs: a wrong browser history sequence, and ambiguous selectors, because Next keeps the hidden previous page in the DOM, so there are two title fields. I fixed the test, not the app. The run against the old code left one "Untitled document"; it was deleted in the clean-up.
- **Code freeze: 11:44.**
- **King's decisions:** fix only 1–4; the Style dropdown; wrapping titles; keep only the seed data; the list of things not to add, with reasons, in the README.

### 14. ~11:55 (T+120): data-loss bug, card menu, multi-share, final clean-up

<details><summary>Prompt (word for word)</summary>

> Two more findings from manual testing, plus one small UX change. Work in this order:
>
> 1. CRITICAL BUG (fix first): stale document content.
>    Steps: create or open a doc, type, wait for "Saved", go back home,
>    then open the SAME doc again. The editor shows empty
>    ("Start typing…"). Go back and open it a second time and the saved
>    text appears.
>    This is likely the same root cause as the "Creating…" bug: Next 16
>    keeps the editor page alive/cached and shows stale state, or the
>    editor initialises before fresh data loads.
>    Risk: if the user types into the stale empty view, autosave could
>    overwrite the real content. Treat it as a data-loss bug.
>    Fix so that:
>    - every time a document is opened, its content is fetched fresh
>      from the server (no stale client or router cache for document
>      data);
>    - the editor shows a loading state and only mounts or sets content
>      after the fresh data arrives, re-initialising when the document
>      id changes or the page becomes visible again;
>    - autosave is disabled until the real content has loaded, so it can
>      never save stale or empty content over the document.
>    Add a browser test for exactly these steps (type, Saved, back,
>    reopen: content shows immediately on the first reopen), plus the
>    browser Back button variant. Confirm the test fails on the old code.
>    Deploy and log it in AI_WORKFLOW as another bug the automated checks
>    missed and manual testing caught.
>
> 2. Dashboard card actions (only after 1 is deployed; time-box 20
>    minutes, finish by 12:25):
>    - Add a "⋯" menu on each document card: Rename, Share, Delete.
>    - The owner sees all three. Shared users see Rename only (they can
>      edit titles).
>    - Rename: inline in the card or in a small in-app dialog.
>    - Share: opens the document with the Share panel focused (reuse the
>      existing panel; no second share UI).
>    - Delete: an in-app confirmation dialog (NOT window.confirm), then
>      the card disappears.
>    - Clicking the card itself still opens the document; the menu must
>      not trigger that.
>    - Reuse the existing API routes and server checks. Add a browser
>      test.
>    If it isn't done and tested by 12:25, drop it and leave the code as
>    it was.
>
> 3. Share with several people at once (time-box 10 minutes, after 2):
>    - In the Share panel, replace the single dropdown with a checklist
>      of everyone who doesn't have access yet, and one "Share" button.
>    - Share with all ticked people in one action, and show one
>      confirmation ("Shared with Bob and Carol").
>    - Keep the server checks (owner only, no duplicates, not yourself).
>      If anything fails partway, show which people succeeded and which
>      didn't.
>    - Update the browser test for sharing.
>    If it isn't working and tested within 10 minutes, keep the current
>    single-person picker.
>
> 4. README "Deliberately left out": add "PDF import: PDFs don't store
>    document structure (paragraphs, headings), so imports come out
>    messy, and scanned PDFs have no text. Next step: pdf.js text
>    extraction with layout cleanup." Add it under "What I'd build next"
>    too. If step 3 shipped, remove "sharing with several people at
>    once" from the left-out list.
>
> 5. Clean up the live database before I record: delete my test
>    documents ("Alice document", "Alice document 2", "RSQ8_Script") and
>    anything else created during testing. Keep only the seeded demo
>    data.
>
> 6. Final full test run on the live site, deploy, update the prompt log,
>    decision log and docs, then freeze for good. Tell me as soon as it's
>    ready so I can record by 12:30.
</details>

- **1. Data-loss bug (11:56–12:02, deployed 12:02):**
  - **Cause:** Next keeps the document page alive and hidden. `DocLoader` kept its first copy, and the editor was rebuilt from it. I also found two more problems:
    - the autosaver was reused after being disposed;
    - `dispose()` cancelled the final save, so typing and leaving within 1 s lost edits.
  - **Fix:** a fresh `no-store` fetch every time the page is shown, with a skeleton until it arrives; the old copy dropped when hidden; the editor keyed per load; the autosaver owned by the editor's effect; and `dispose()` sending pending edits. 2 new unit tests.
  - **Browser test** (your steps, plus browser Back, browser Forward and leaving within 1 s): **failed all 5 checks on the old code**, including the server actually losing text, which confirms the data loss. It passes on the new code, locally and live.
  - **Went wrong:** my first fix disposed the memoised autosaver on React's development double-mount, so no saves were sent at all. The new test caught it (it failed on the "fixed" code too). I moved the autosaver into the effect's lifecycle.
- **2. Card menu (12:02–12:04, deployed 12:04, well inside the box):** a new `CardMenu` component that reuses the existing routes. 14 browser checks pass: the menu doesn't open the doc; owner sees Rename/Share/Delete and Bob sees Rename only; empty rename rejected; Share opens `#share` with the panel focused; the in-app delete dialog (no `window.confirm`), where Cancel keeps the card and Delete removes it (404 on the server); the card body still opens the doc; Bob's rename is saved; Bob's API delete returns 403.
- **3. Multi-share (12:04–12:07, deployed 12:07, inside the 10 minutes):** the checklist calls the existing per-person route for each ticked person, so all server checks are unchanged. The button reads "Share with 2 people" and the result is one message, "Shared with Bob and Carol". The browser test also forces a partial failure (Carol shared elsewhere while the panel is open): "Shared with Bob. Couldn't share with Carol (Already shared with Carol)."
  - **Went wrong:** the test's exact-text match missed the ✓ prefix (a test bug). The first partial-failure message had doubled punctuation; fixed.
- **4.** README updated: PDF import added to "Deliberately left out" and "What I'd build next"; multi-person sharing removed from the left-out list (it shipped).
- **5. Database clean-up:** deleted "PROFILE", "RSQ8_Script", "Alice document 2", "Alice document" (Alice) and an "Untitled document" (Bob). The Welcome document had been edited at 11:56 (one empty paragraph added at the end), so I restored the exact seed content. It's shared with Bob only.
- **6. Final live run (12:08–12:11):** 35/35 unit tests; 37/37 HTTP checks; browser suites all pass: stale content, card menu, sharing (including partial failure), editor and autosave (including offline), upload, drag and drop, export, print, phone width, the "New document" button and the Style dropdown. The test documents were deleted afterwards; only the seed remains. Screenshots retaken. **Code frozen for good at 12:11.**
- **King's decisions:** the order; treat stale content as data loss; the time boxes and drop rules; in-app delete dialog; Share reuses the panel; PDF import wording; database clean-up before recording.

### 15. ~12:15 (T+140): Google Drive submission package

<details><summary>Prompt (word for word)</summary>

> Prepare the Google Drive submission package. No code changes; the code stays frozen.
>
> Create a folder outside the repo: C:\Users\user\projects\ajaia-submission\ containing:
>
> 1. collab-docs-source.zip: the full source code from the current main branch (use `git archive` so only committed files are included). Confirm it does NOT contain .env, .env.local, node_modules, .next, or any secrets.
> 2. README.md
> 3. ARCHITECTURE.md
> 4. AI_WORKFLOW.md
> 5. SUBMISSION.md
> 6. PROMPT_LOG.md and DECISIONS.md (from docs/)
> 7. screenshots/: all images from docs/screenshots/
> 8. samples/: the sample .txt/.md/.docx files reviewers can upload
> 9. VIDEO_URL.txt: placeholder text "LOOM_LINK_HERE"; I'll add the real link after recording.
>
> Then:
> - Check SUBMISSION.md lists exactly these files, plus: live URL (https://collab-docs-king.vercel.app), repo URL, demo users (Alice, Bob, Carol) and how to test sharing, what's working, what's incomplete, and what I'd build next with 2–4 more hours.
> - Add a line to SUBMISSION.md: "Google Drive folder: DRIVE_LINK_HERE" (I'll fill it in).
> - Scan every file in the folder for secrets (API keys, DATABASE_URL, tokens). Report what you checked.
> - Commit and push any doc updates to the repo.
> - Tell me the folder path and list its contents with file sizes.
</details>

- **Did:** SUBMISSION.md now has a Links section (live, repo, "Google Drive folder: DRIVE_LINK_HERE", video); a "What's included" table that matches the Drive folder exactly, with each file's repo location; and a "Demo users and how to test sharing" section. VIDEO_URL.txt set to `LOOM_LINK_HERE`. Built `C:\Users\user\projects\ajaia-submission\` from `git archive` and copies of the committed docs, then scanned it for secrets (see King's report).
- **Note:** the repo's branch is `master`, not `main`. The zip is the archive of `master` at the commit that includes this entry.
- **No code changes.**
- **King's decisions:** the package contents and layout; placeholders for the Drive and Loom links.

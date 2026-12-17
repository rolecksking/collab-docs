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

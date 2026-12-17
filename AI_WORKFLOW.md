# AI workflow

Every prompt, what was done, what went wrong and my decisions are in [docs/PROMPT_LOG.md](docs/PROMPT_LOG.md). The reasons behind choices are in [docs/DECISIONS.md](docs/DECISIONS.md).

## 1. Which AI tools I used

- **Claude Code (Claude Opus 5.5)** in my IDE was the builder: code, tests, deploys, browser checks and first drafts of the docs.
- **Claude (chat)** helped me plan the scope and time boxes and review progress between steps.
- My role: I set the scope, the rules and the time plan, reviewed the result and screenshots after each step, and made every product decision.

The working rules I gave at the start: small steps; run, test and show each one before moving on; never call something done without testing it; secrets only in environment variables; keep a decision log and a prompt log.

## 2. Where AI sped things up

- **Scaffolding and plumbing:** the Next.js app, schema and seed script, API routes, Zod validation and error handling. The core was live about 50 minutes after the start.
- **Converters:** Markdown, .txt and .docx to editor JSON, and JSON back to Markdown. These are fiddly mapping code that would take much longer by hand, and each came with unit tests.
- **Tests as a by-product:** 30 unit tests and a 37-check HTTP smoke test, re-run against the live site after every deploy.
- **Browser checks:** scripted Playwright runs as each user (Alice, Bob, Carol), plus offline autosave, drag and drop, print and phone width. These replaced a lot of manual clicking.
- **UI polish** in one 35-minute pass without touching the API or the database.

## 3. What AI output I changed or rejected

- **Sharing twice silently "succeeded" → changed.** In the AI's first sharing API, sharing twice and removing a non-member both returned success. I ruled out sharing with yourself and sharing twice. Both now return a clear error, and the smoke test checks them.
- **The "clean database" claim was wrong.** The AI reported that only the seeded demo document remained. I spotted a second document on Alice's home page. It was a leftover from a browser test run, and two more were found and removed with it. The final test run now snapshots the database first and deletes only the documents it created.
- **Manual testing caught a data-loss bug the automated checks missed.**
  - **Steps:** type, wait for "Saved", go home, reopen the same document. The editor showed an empty copy, and typing there could have saved over the real content.
  - **Cause:** Next 16 keeps pages alive and hidden. The AI's loader kept the first copy it had loaded, and the autosaver was reused after being disposed.
  - **Fix:** a fresh fetch on every open, the editor built only from that data, and pending edits sent when the editor closes.
  - **Proof:** a browser test with my exact steps (plus browser Back/Forward). On the old code it failed all 5 checks, including the server losing text. On the new code it passes.
  - My first fix attempt broke autosave entirely, because React mounts effects twice in development. The test caught that before deploy.
- **QA found a bug the automated checks missed.** My testing and a second reviewer's pass showed that "+ New document" stayed on "Creating…" after returning home. The AI's code only reset it on error, and Next 16 keeps the page's state when you come back. The reviewer had also seen a stray duplicate document. The fix: a run-once gate with unit tests, a reset whenever the page is shown, and a browser test that fails on the old code and passes on the new.
- **UX changes from my review:** a Style dropdown instead of H1/H2 buttons, and wrapping long titles. I also told the AI what not to add (font controls, alignment, multi-person sharing, images) and to record why in the README.
- **I set the guardrails up front rather than accepting defaults:**
  - access checked on the server for every read and write, not just hidden in the UI;
  - explicit autosave states ("Saving… / Saved / Couldn't save, retrying") and never losing typing silently;
  - shared users can edit, but only the owner can share or delete.
- **Scope held back:** .docx was allowed only after .txt/.md was finished, tested and deployed. The extras (polish, drag and drop, export) each got a time box and a fallback ("Markdown only if PDF fights").
- **Code freeze moved earlier:** at the AI's suggestion, I froze the code at 11:25 instead of 11:55. I reopened it once for the four QA fixes, which ended in a final freeze at 11:44.

The AI also rejected some of its own first ideas after checking the facts. For example, it dropped mammoth's Markdown output because that API is deprecated and loses underline. These cases are logged in the decision log.

## 4. How I checked correctness and UX

- **Nothing counted as done until it was tested and I had seen the result:** a test run, a live URL or a screenshot at every step.
- **Automated:**
  - unit tests (access rules, autosave failure cases, import and export);
  - the HTTP smoke test (every role × action, share lifecycle, upload validation), run locally and against production after each deploy;
  - TypeScript, ESLint and `next build` before each deploy.
- **In a real browser (Playwright on the live site):**
  - formatting and autosave survive a reload;
  - autosave going offline shows "retrying" and recovers;
  - Bob sees "Shared with you · can edit" with no Share or Delete;
  - Carol gets "No access";
  - bad files are rejected with a message;
  - a dropped file opens as a document;
  - the Markdown download content is correct;
  - print shows only the page;
  - there is no sideways scrolling at phone width, and keyboard focus is visible;
  - a title containing `<script>` shows as plain text;
  - a double click on "New document" creates exactly one document, and the button resets after both in-app and browser Back;
  - the Style dropdown and its shortcuts work, and long titles wrap without clipping.
- **Screenshots I reviewed** caught problems the tests didn't: an imported document showed its title twice, and the leftover test documents. Both were fixed.

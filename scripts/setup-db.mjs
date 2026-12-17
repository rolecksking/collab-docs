// Creates tables and seeds users + one demo document. Idempotent.
// Usage: node --env-file=.env.local scripts/setup-db.mjs
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Run `vercel env pull .env.local` first.");
  process.exit(1);
}
const sql = neon(url);

const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
for (const stmt of schema.split(";").map((s) => s.replace(/--.*$/gm, "").trim()).filter(Boolean)) {
  await sql.query(stmt);
}

const users = [
  ["alice", "Alice", "alice@example.com"],
  ["bob", "Bob", "bob@example.com"],
  ["carol", "Carol", "carol@example.com"],
];
for (const [id, name, email] of users) {
  await sql`INSERT INTO users (id, name, email) VALUES (${id}, ${name}, ${email}) ON CONFLICT (id) DO NOTHING`;
}

// One demo doc owned by Alice and shared with Bob, so sharing can be tested immediately.
const DEMO_ID = "00000000-0000-4000-8000-000000000001";
const demo = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Welcome to Collab Docs" }] },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "This document is owned by " },
        { type: "text", marks: [{ type: "bold" }], text: "Alice" },
        { type: "text", text: " and shared with " },
        { type: "text", marks: [{ type: "italic" }], text: "Bob" },
        { type: "text", text: ". Carol can't open it." },
      ],
    },
    {
      type: "bulletList",
      content: ["Switch user in the header", "Open this doc as Bob and edit it", "Try it as Carol: access denied"].map((t) => ({
        type: "listItem",
        content: [{ type: "paragraph", content: [{ type: "text", text: t }] }],
      })),
    },
  ],
};
await sql`INSERT INTO documents (id, owner_id, title, content)
          VALUES (${DEMO_ID}, 'alice', 'Welcome (shared with Bob)', ${JSON.stringify(demo)}::jsonb)
          ON CONFLICT (id) DO NOTHING`;
await sql`INSERT INTO shares (document_id, user_id) VALUES (${DEMO_ID}, 'bob') ON CONFLICT DO NOTHING`;

const [{ count }] = await sql`SELECT count(*)::int AS count FROM users`;
console.log(`Database ready: ${count} users, demo document ${DEMO_ID}.`);

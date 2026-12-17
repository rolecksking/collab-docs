import { db } from "./db";
import { AccessError, can, roleFor, type Action, type Role } from "./access";
import type { TiptapDoc } from "./validation";

/** Data layer. Every function that touches one document goes through `authorize`, so access is enforced server-side. */

export type DocSummary = { id: string; title: string; ownerId: string; ownerName: string; updatedAt: string; sharedWith: string[] };
export type DocDetail = Omit<DocSummary, "sharedWith"> & {
  content: TiptapDoc;
  role: Role;
  sharedWith: { id: string; name: string }[];
};

export const EMPTY_DOC: TiptapDoc = { type: "doc", content: [{ type: "paragraph" }] };

type Row = {
  id: string;
  title: string;
  owner_id: string;
  owner_name: string;
  updated_at: string;
  content: TiptapDoc;
  shared_with: { id: string; name: string }[] | null;
};

async function loadDoc(id: string): Promise<Row | null> {
  const rows = (await db()`
    SELECT d.id, d.title, d.owner_id, o.name AS owner_name, d.updated_at, d.content,
           (SELECT json_agg(json_build_object('id', u.id, 'name', u.name) ORDER BY u.name)
              FROM shares s JOIN users u ON u.id = s.user_id WHERE s.document_id = d.id) AS shared_with
      FROM documents d JOIN users o ON o.id = d.owner_id
     WHERE d.id = ${id}`) as Row[];
  return rows[0] ?? null;
}

const MESSAGES: Record<Action, string> = {
  read: "You don't have access to this document. Ask the owner to share it with you.",
  write: "You don't have permission to edit this document.",
  share: "Only the owner can change who this document is shared with.",
  delete: "Only the owner can delete this document.",
};

/** Load a document and check the user may perform `action` on it. Throws AccessError otherwise. */
export async function authorize(userId: string, id: string, action: Action): Promise<{ row: Row; role: Role }> {
  const row = await loadDoc(id);
  if (!row) throw new AccessError(404, "This document doesn't exist or was deleted.");
  const role = roleFor(userId, { ownerId: row.owner_id, sharedWith: (row.shared_with ?? []).map((u) => u.id) });
  if (!can(role, action)) throw new AccessError(403, MESSAGES[action]);
  return { row, role: role! };
}

function toDetail(row: Row, role: Role): DocDetail {
  return {
    id: row.id,
    title: row.title,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    updatedAt: row.updated_at,
    content: row.content,
    role,
    sharedWith: row.shared_with ?? [],
  };
}

export async function listDocuments(userId: string): Promise<{ owned: DocSummary[]; shared: DocSummary[] }> {
  const rows = (await db()`
    SELECT d.id, d.title, d.owner_id, o.name AS owner_name, d.updated_at,
           (d.owner_id = ${userId}) AS is_owner,
           (SELECT coalesce(json_agg(u.name ORDER BY u.name), '[]'::json)
              FROM shares s JOIN users u ON u.id = s.user_id WHERE s.document_id = d.id) AS shared_names
      FROM documents d JOIN users o ON o.id = d.owner_id
     WHERE d.owner_id = ${userId}
        OR EXISTS (SELECT 1 FROM shares s WHERE s.document_id = d.id AND s.user_id = ${userId})
     ORDER BY d.updated_at DESC`) as (Omit<Row, "content" | "shared_with"> & { is_owner: boolean; shared_names: string[] })[];
  const summary = (r: (typeof rows)[number]): DocSummary => ({
    id: r.id,
    title: r.title,
    ownerId: r.owner_id,
    ownerName: r.owner_name,
    updatedAt: r.updated_at,
    // Only the owner sees who else has access.
    sharedWith: r.is_owner ? r.shared_names : [],
  });
  return { owned: rows.filter((r) => r.is_owner).map(summary), shared: rows.filter((r) => !r.is_owner).map(summary) };
}

export async function getDocument(userId: string, id: string): Promise<DocDetail> {
  const { row, role } = await authorize(userId, id, "read");
  return toDetail(row, role);
}

export async function createDocument(userId: string, title: string, content: TiptapDoc = EMPTY_DOC): Promise<{ id: string }> {
  const rows = (await db()`
    INSERT INTO documents (owner_id, title, content) VALUES (${userId}, ${title}, ${JSON.stringify(content)}::jsonb)
    RETURNING id`) as { id: string }[];
  return rows[0];
}

export async function updateDocument(userId: string, id: string, patch: { title?: string; content?: TiptapDoc }) {
  await authorize(userId, id, "write");
  const rows = (await db()`
    UPDATE documents
       SET title = COALESCE(${patch.title ?? null}, title),
           content = COALESCE(${patch.content ? JSON.stringify(patch.content) : null}::jsonb, content),
           updated_at = now()
     WHERE id = ${id}
     RETURNING updated_at`) as { updated_at: string }[];
  return { updatedAt: rows[0].updated_at };
}

export async function deleteDocument(userId: string, id: string) {
  await authorize(userId, id, "delete");
  await db()`DELETE FROM documents WHERE id = ${id}`;
}

export class ShareInputError extends Error {}

export async function shareDocument(userId: string, id: string, targetId: string) {
  const { row } = await authorize(userId, id, "share");
  if (targetId === row.owner_id) throw new ShareInputError("The owner already has access.");
  const target = (await db()`SELECT id, name FROM users WHERE id = ${targetId}`) as { id: string; name: string }[];
  if (!target[0]) throw new ShareInputError("That user doesn't exist.");
  const inserted = (await db()`
    INSERT INTO shares (document_id, user_id) VALUES (${id}, ${targetId}) ON CONFLICT DO NOTHING RETURNING user_id`) as unknown[];
  if (inserted.length === 0) throw new ShareInputError(`Already shared with ${target[0].name}.`);
  return { name: target[0].name };
}

export async function unshareDocument(userId: string, id: string, targetId: string) {
  await authorize(userId, id, "share");
  const removed = (await db()`
    DELETE FROM shares s USING users u
     WHERE s.document_id = ${id} AND s.user_id = ${targetId} AND u.id = s.user_id
     RETURNING u.name`) as { name: string }[];
  if (removed.length === 0) throw new ShareInputError("That user doesn't have access.");
  return { name: removed[0].name };
}

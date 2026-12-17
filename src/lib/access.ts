/**
 * Access rules: the single source of truth, used by every document route.
 * Pure functions (no DB) so they can be unit-tested directly.
 *
 *   owner  → read, write, share, delete
 *   editor → read, write (content + title)   [a user the doc is shared with]
 *   none   → nothing
 */

export type Role = "owner" | "editor";
export type Action = "read" | "write" | "share" | "delete";

const PERMISSIONS: Record<Role, readonly Action[]> = {
  owner: ["read", "write", "share", "delete"],
  editor: ["read", "write"],
};

export function roleFor(userId: string, doc: { ownerId: string; sharedWith: readonly string[] }): Role | null {
  if (doc.ownerId === userId) return "owner";
  if (doc.sharedWith.includes(userId)) return "editor";
  return null;
}

export function can(role: Role | null, action: Action): boolean {
  return role !== null && PERMISSIONS[role].includes(action);
}

/** Thrown by the data layer; the API maps it to 403/404 with a friendly message. */
export class AccessError extends Error {
  constructor(
    readonly status: 403 | 404,
    message: string,
  ) {
    super(message);
  }
}

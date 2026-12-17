import { cookies } from "next/headers";
import { db } from "./db";

/**
 * MOCKED AUTH. The "signed in" user is a cookie set by the header switcher.
 * The server still checks every request against this user, but anyone can switch.
 * Real auth (e.g. OAuth/SSO) is out of scope.
 */
export const USER_COOKIE = "uid";
export const DEFAULT_USER = "alice";

export type User = { id: string; name: string; email: string };

export async function listUsers(): Promise<User[]> {
  return (await db()`SELECT id, name, email FROM users ORDER BY name`) as User[];
}

export async function currentUser(): Promise<User> {
  const id = (await cookies()).get(USER_COOKIE)?.value ?? DEFAULT_USER;
  const rows = (await db()`SELECT id, name, email FROM users WHERE id = ${id}`) as User[];
  if (rows[0]) return rows[0];
  const fallback = (await db()`SELECT id, name, email FROM users WHERE id = ${DEFAULT_USER}`) as User[];
  return fallback[0];
}

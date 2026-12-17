import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser, listUsers, USER_COOKIE } from "@/lib/session";
import { fail, handle, readJson } from "@/lib/http";

/** GET: who am I + all seeded users (for the switcher). */
export async function GET() {
  return handle(async () => NextResponse.json({ user: await currentUser(), users: await listUsers() }));
}

/** POST { userId }: switch the mocked signed-in user. */
export async function POST(req: Request) {
  return handle(async () => {
    const { userId } = await readJson(req, z.object({ userId: z.string() }));
    const user = (await listUsers()).find((u) => u.id === userId);
    if (!user) return fail(400, "Unknown user.");
    const res = NextResponse.json({ user });
    res.cookies.set(USER_COOKIE, user.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return res;
  });
}

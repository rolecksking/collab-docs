import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { shareDocument, unshareDocument } from "@/lib/documents";
import { handle, readJson } from "@/lib/http";
import { DocIdSchema, ShareSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/documents/[id]/shares">;

/** POST { userId }: owner grants access. */
export async function POST(req: Request, ctx: Ctx) {
  return handle(async () => {
    const id = DocIdSchema.parse((await ctx.params).id);
    const { userId } = await readJson(req, ShareSchema);
    await shareDocument((await currentUser()).id, id, userId);
    return NextResponse.json({ ok: true });
  });
}

/** DELETE { userId }: owner removes access. */
export async function DELETE(req: Request, ctx: Ctx) {
  return handle(async () => {
    const id = DocIdSchema.parse((await ctx.params).id);
    const { userId } = await readJson(req, ShareSchema);
    await unshareDocument((await currentUser()).id, id, userId);
    return NextResponse.json({ ok: true });
  });
}

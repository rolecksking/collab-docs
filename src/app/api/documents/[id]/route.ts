import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { deleteDocument, getDocument, updateDocument } from "@/lib/documents";
import { handle, readJson } from "@/lib/http";
import { DocIdSchema, UpdateDocSchema } from "@/lib/validation";

type Ctx = RouteContext<"/api/documents/[id]">;

export async function GET(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const id = DocIdSchema.parse((await ctx.params).id);
    return NextResponse.json(await getDocument((await currentUser()).id, id));
  });
}

export async function PATCH(req: Request, ctx: Ctx) {
  return handle(async () => {
    const id = DocIdSchema.parse((await ctx.params).id);
    const patch = await readJson(req, UpdateDocSchema);
    return NextResponse.json(await updateDocument((await currentUser()).id, id, patch));
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const id = DocIdSchema.parse((await ctx.params).id);
    await deleteDocument((await currentUser()).id, id);
    return new NextResponse(null, { status: 204 });
  });
}

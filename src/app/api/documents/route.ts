import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { createDocument, listDocuments } from "@/lib/documents";
import { handle, readJson } from "@/lib/http";
import { CreateDocSchema } from "@/lib/validation";

export async function GET() {
  return handle(async () => NextResponse.json(await listDocuments((await currentUser()).id)));
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await currentUser();
    const { title, content } = await readJson(req, CreateDocSchema);
    return NextResponse.json(await createDocument(user.id, title, content), { status: 201 });
  });
}

import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { createDocument } from "@/lib/documents";
import { fail, handle } from "@/lib/http";
import { ImportError, importFile, MAX_UPLOAD_BYTES } from "@/lib/import";
import { docxToDoc } from "@/lib/docx";
import { ContentSchema } from "@/lib/validation";

export const maxDuration = 30;

/** POST multipart/form-data { file }: creates a new document owned by the current user. */
export async function POST(req: Request) {
  return handle(async () => {
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return fail(400, "Choose a file to upload.");
    if (file.size > MAX_UPLOAD_BYTES) return fail(400, "That file is too large. The limit is 1 MB.");

    let imported;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      imported = file.name.toLowerCase().endsWith(".docx") ? await docxToDoc(file.name, bytes) : importFile(file.name, bytes);
    } catch (e) {
      if (e instanceof ImportError) return fail(400, e.message);
      throw e;
    }
    const content = ContentSchema.parse(imported.content); // same size cap as normal saves
    const user = await currentUser();
    const { id } = await createDocument(user.id, imported.title, content);
    return NextResponse.json({ id, title: imported.title }, { status: 201 });
  });
}

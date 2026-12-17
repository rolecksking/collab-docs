import { z } from "zod";

export const MAX_TITLE = 200;
export const MAX_CONTENT_BYTES = 500_000;

export const TitleSchema = z
  .string({ error: "Title is required." })
  .trim()
  .min(1, "Title can't be empty.")
  .max(MAX_TITLE, `Title must be ${MAX_TITLE} characters or fewer.`);

/** Tiptap JSON document. Structure is checked loosely (root must be a doc); size is capped. */
export const ContentSchema = z
  .object({ type: z.literal("doc"), content: z.array(z.any()).optional() })
  .passthrough()
  .refine((c) => JSON.stringify(c).length <= MAX_CONTENT_BYTES, "Document is too large to save (max 500 KB).");

export const DocIdSchema = z.uuid({ error: "Document not found." });
export const UserIdSchema = z.string().trim().min(1, "Pick a user.");

export const CreateDocSchema = z.object({ title: TitleSchema, content: ContentSchema.optional() });
export const UpdateDocSchema = z
  .object({ title: TitleSchema.optional(), content: ContentSchema.optional() })
  .refine((v) => v.title !== undefined || v.content !== undefined, "Nothing to update.");
export const ShareSchema = z.object({ userId: UserIdSchema });

export type TiptapDoc = z.infer<typeof ContentSchema>;

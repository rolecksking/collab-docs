import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { AccessError } from "./access";
import { ShareInputError } from "./documents";

export class BadRequest extends Error {}

export function fail(status: number, message: string) {
  return NextResponse.json({ error: { message } }, { status });
}

export async function readJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const body = await req.json().catch(() => {
    throw new BadRequest("Request body must be JSON.");
  });
  return schema.parse(body);
}

/** Wraps a route handler: maps known errors to friendly JSON responses. */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AccessError) return fail(e.status, e.message);
    if (e instanceof ZodError) return fail(400, e.issues[0]?.message ?? "Invalid input.");
    if (e instanceof BadRequest || e instanceof ShareInputError) return fail(400, e.message);
    console.error(e);
    return fail(500, "Something went wrong on our side. Please try again.");
  }
}

import { NextResponse } from "next/server";
import { HttpError } from "@/server/auth";

// Wrap a route handler body so thrown HttpErrors (and unexpected errors) become
// proper JSON responses with the right status code.
export async function handle(
  fn: () => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message =
      err instanceof Error ? err.message : "Something went wrong.";
    // 400 for app-level Errors (validation, state-machine guards), which are
    // thrown deliberately by the domain layer.
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export function jsonOk(data: unknown = { ok: true }): NextResponse {
  return NextResponse.json(data);
}

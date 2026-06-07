import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { getCurrentUser } from "@/server/auth";

// Returns the current user (or null). Polled by the client AuthContext so that
// role/active changes propagate without a re-login.
export async function GET() {
  return handle(async () => {
    const user = await getCurrentUser();
    return NextResponse.json({ user });
  });
}

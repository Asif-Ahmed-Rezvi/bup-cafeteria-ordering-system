import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { collection } from "@/lib/mongodb/collections";
import { verifyPassword } from "@/lib/auth/password";
import { serializeUser } from "@/server/auth";
import { createSessionCookie } from "@/lib/auth/session";

export async function POST(req: Request) {
  return handle(async () => {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!email || !password) throw new Error("Email and password are required.");

    const users = await collection("users");
    const doc = (await users.findOne({ email })) as Record<string, unknown> | null;
    // Same message whether the email is unknown or the password is wrong.
    if (!doc || !(await verifyPassword(password, String(doc.passwordHash)))) {
      throw new Error("Invalid email or password.");
    }
    if (doc.isActive === false) {
      throw new Error("Your account has been deactivated.");
    }
    const user = serializeUser(doc)!;
    await createSessionCookie(user.uid);
    return NextResponse.json({ user });
  });
}

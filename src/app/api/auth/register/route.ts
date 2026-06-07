import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { registerCustomer } from "@/server/users";
import { createSessionCookie } from "@/lib/auth/session";
import { isValidEmail, isValidBdPhone } from "@/lib/utils";

export async function POST(req: Request) {
  return handle(async () => {
    const body = await req.json();
    const { name, email, phone, password } = body ?? {};
    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
      throw new Error("All fields are required.");
    }
    if (!isValidEmail(email)) throw new Error("Please enter a valid email address.");
    if (!isValidBdPhone(phone)) throw new Error("Please enter a valid phone number.");
    if (String(password).length < 6)
      throw new Error("Password should be at least 6 characters.");

    const user = await registerCustomer({ name, email, phone, password });
    await createSessionCookie(user.uid);
    return NextResponse.json({ user });
  });
}

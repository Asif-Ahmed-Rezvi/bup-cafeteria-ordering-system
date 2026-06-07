import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireRole, HttpError } from "@/server/auth";
import { createStaffAccount } from "@/server/users";
import { isValidEmail, isValidBdPhone } from "@/lib/utils";

// Create a kitchen/manager staff account. Managers may only create staff for
// their own cafeteria; super admins for any.
export async function POST(req: Request) {
  return handle(async () => {
    const actor = await requireRole("manager", "superAdmin");
    const body = await req.json();
    const { name, email, phone, password, role, cafeteriaId } = body ?? {};
    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password)
      throw new Error("All fields are required.");
    if (role !== "kitchen" && role !== "manager")
      throw new Error("Role must be kitchen or manager.");
    if (!cafeteriaId) throw new Error("A cafeteria is required.");
    if (!isValidEmail(email)) throw new Error("Please enter a valid email address.");
    if (!isValidBdPhone(phone)) throw new Error("Please enter a valid phone number.");
    if (String(password).length < 6)
      throw new Error("Password should be at least 6 characters.");
    if (actor.role === "manager") {
      if (actor.cafeteriaId !== cafeteriaId)
        throw new HttpError(403, "Outside your cafeteria.");
      if (role === "manager")
        throw new HttpError(403, "Managers can only create kitchen staff.");
    }
    const user = await createStaffAccount({
      name,
      email,
      phone,
      password,
      role,
      cafeteriaId,
    });
    return NextResponse.json({ user });
  });
}

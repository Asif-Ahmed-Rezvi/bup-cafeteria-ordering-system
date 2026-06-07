import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser, getCurrentUser } from "@/server/auth";
import { updateProfile } from "@/server/users";

// Update the current user's own profile fields.
export async function PATCH(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.phone !== undefined) data.phone = String(body.phone).trim();
    if (body.profileImage !== undefined) data.profileImage = body.profileImage;
    if (body.notificationToken !== undefined)
      data.notificationToken = body.notificationToken;
    await updateProfile(user.uid, data);
    return NextResponse.json({ user: await getCurrentUser() });
  });
}

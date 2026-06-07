import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser, requireRole, serializeUser, HttpError } from "@/server/auth";
import { collection } from "@/lib/mongodb/collections";
import { listAllUsers, listCafeteriaStaff } from "@/server/users";
import type { AppUser, UserRole } from "@/lib/types";

// GET /api/users                  -> all users (superAdmin)
// GET /api/users?role=manager     -> users with that role (superAdmin)
// GET /api/users?cafeteriaId=...   -> kitchen+manager staff of that cafeteria
//     (superAdmin, or the manager who owns the cafeteria)
export async function GET(req: Request) {
  return handle(async () => {
    const params = new URL(req.url).searchParams;
    const cafeteriaId = params.get("cafeteriaId");
    const role = params.get("role") as UserRole | null;

    if (cafeteriaId) {
      const user = await requireUser();
      if (
        user.role !== "superAdmin" &&
        !(user.role === "manager" && user.cafeteriaId === cafeteriaId)
      ) {
        throw new HttpError(403, "You don't have permission to do this.");
      }
      return NextResponse.json({ users: await listCafeteriaStaff(cafeteriaId) });
    }

    await requireRole("superAdmin");
    if (role) {
      const users = await collection("users");
      const docs = await users.find({ role }).toArray();
      const list = (docs as Record<string, unknown>[]).map((d) => serializeUser(d)!);
      return NextResponse.json({ users: list as AppUser[] });
    }
    return NextResponse.json({ users: await listAllUsers() });
  });
}

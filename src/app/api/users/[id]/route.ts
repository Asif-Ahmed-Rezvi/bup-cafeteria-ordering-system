import { handle, jsonOk } from "@/server/http";
import { requireRole, HttpError } from "@/server/auth";
import { collection, toObjectId } from "@/lib/mongodb/collections";
import { adminUpdateUser } from "@/server/users";
import type { AppUser } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

// Super admin updates a user's role / cafeteria / active state / name / phone.
// Managers may toggle isActive for staff within their own cafeteria.
export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const actor = await requireRole("superAdmin", "manager");
    const { id } = await params;
    const body = await req.json();

    if (actor.role === "manager") {
      const oid = toObjectId(id);
      if (!oid) throw new HttpError(404, "User not found.");
      const users = await collection("users");
      const target = (await users.findOne({ _id: oid })) as Record<
        string,
        unknown
      > | null;
      if (!target || target.cafeteriaId !== actor.cafeteriaId)
        throw new HttpError(403, "Outside your cafeteria.");
      // Managers may only change the active flag.
      if (typeof body.isActive !== "boolean")
        throw new HttpError(403, "Managers may only change active status.");
      await adminUpdateUser(id, { isActive: body.isActive });
      return jsonOk();
    }

    const data: Partial<
      Pick<AppUser, "role" | "cafeteriaId" | "isActive" | "name" | "phone">
    > = {};
    if (body.role !== undefined) data.role = body.role;
    if (body.cafeteriaId !== undefined) data.cafeteriaId = body.cafeteriaId;
    if (body.isActive !== undefined) data.isActive = body.isActive;
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.phone !== undefined) data.phone = String(body.phone).trim();
    await adminUpdateUser(id, data);
    return jsonOk();
  });
}

import { handle, jsonOk } from "@/server/http";
import { collection, serialize, toObjectId } from "@/lib/mongodb/collections";
import { requireRole, HttpError } from "@/server/auth";
import type { AppUser, Category } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

async function loadOwned(id: string, user: AppUser): Promise<Category> {
  const oid = toObjectId(id);
  if (!oid) throw new HttpError(404, "Category not found.");
  const categories = await collection("categories");
  const doc = await categories.findOne({ _id: oid });
  if (!doc) throw new HttpError(404, "Category not found.");
  const category = serialize<Category>(doc as Record<string, unknown>)!;
  if (user.role === "manager" && user.cafeteriaId !== category.cafeteriaId)
    throw new HttpError(403, "Outside your cafeteria.");
  return category;
}

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("manager", "superAdmin");
    const { id } = await params;
    await loadOwned(id, user);
    const body = await req.json();
    const set: Record<string, unknown> = { updatedAt: new Date() };
    if (body.name !== undefined) set.name = String(body.name).trim();
    if (body.description !== undefined)
      set.description = String(body.description).trim();
    if (body.active !== undefined) set.active = body.active;
    if (body.sortOrder !== undefined) set.sortOrder = body.sortOrder;
    const categories = await collection("categories");
    await categories.updateOne({ _id: toObjectId(id)! }, { $set: set });
    return jsonOk();
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("manager", "superAdmin");
    const { id } = await params;
    await loadOwned(id, user);
    const categories = await collection("categories");
    await categories.deleteOne({ _id: toObjectId(id)! });
    return jsonOk();
  });
}

import { handle, jsonOk } from "@/server/http";
import { collection, serialize, toObjectId } from "@/lib/mongodb/collections";
import { requireRole, HttpError } from "@/server/auth";
import type { AppUser, MenuItem } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

async function loadOwned(id: string, user: AppUser): Promise<MenuItem> {
  const oid = toObjectId(id);
  if (!oid) throw new HttpError(404, "Menu item not found.");
  const menuItems = await collection("menuItems");
  const doc = await menuItems.findOne({ _id: oid });
  if (!doc) throw new HttpError(404, "Menu item not found.");
  const item = serialize<MenuItem>(doc as Record<string, unknown>)!;
  if (user.role === "manager" && user.cafeteriaId !== item.cafeteriaId)
    throw new HttpError(403, "Outside your cafeteria.");
  return item;
}

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("manager", "superAdmin");
    const { id } = await params;
    await loadOwned(id, user);
    const body = await req.json();
    const set: Record<string, unknown> = { updatedAt: new Date() };
    if (body.categoryId !== undefined) set.categoryId = String(body.categoryId);
    if (body.name !== undefined) set.name = String(body.name).trim();
    if (body.description !== undefined)
      set.description = String(body.description).trim();
    if (body.imageUrl !== undefined) set.imageUrl = body.imageUrl;
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!(price > 0)) throw new Error("Price must be a positive number.");
      set.price = price;
    }
    if (body.available !== undefined) set.available = body.available;
    if (body.preparationTime !== undefined)
      set.preparationTime = body.preparationTime;
    const menuItems = await collection("menuItems");
    await menuItems.updateOne({ _id: toObjectId(id)! }, { $set: set });
    return jsonOk();
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("manager", "superAdmin");
    const { id } = await params;
    await loadOwned(id, user);
    const menuItems = await collection("menuItems");
    await menuItems.deleteOne({ _id: toObjectId(id)! });
    return jsonOk();
  });
}

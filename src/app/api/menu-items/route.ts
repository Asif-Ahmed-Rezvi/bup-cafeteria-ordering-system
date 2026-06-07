import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { collection, serialize } from "@/lib/mongodb/collections";
import { requireUser, requireRole, HttpError } from "@/server/auth";
import type { MenuItem } from "@/lib/types";

// GET /api/menu-items?cafeteriaId=...
export async function GET(req: Request) {
  return handle(async () => {
    await requireUser();
    const cafeteriaId = new URL(req.url).searchParams.get("cafeteriaId");
    if (!cafeteriaId) throw new Error("cafeteriaId is required.");
    const menuItems = await collection("menuItems");
    const docs = await menuItems.find({ cafeteriaId }).toArray();
    const list = (docs as Record<string, unknown>[])
      .map((d) => serialize<MenuItem>(d)!)
      .sort((a, b) => a.name.localeCompare(b.name));
    return NextResponse.json({ menuItems: list });
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireRole("manager", "superAdmin");
    const body = await req.json();
    const cafeteriaId = String(body?.cafeteriaId ?? "");
    if (!cafeteriaId || !body?.categoryId) throw new Error("Cafeteria and category are required.");
    if (!body?.name?.trim()) throw new Error("Name is required.");
    const price = Number(body.price);
    if (!(price > 0)) throw new Error("Price must be a positive number.");
    if (user.role === "manager" && user.cafeteriaId !== cafeteriaId)
      throw new HttpError(403, "Outside your cafeteria.");
    const now = new Date();
    const menuItems = await collection("menuItems");
    const result = await menuItems.insertOne({
      cafeteriaId,
      categoryId: String(body.categoryId),
      name: String(body.name).trim(),
      description: String(body.description ?? "").trim(),
      imageUrl: body.imageUrl ?? null,
      price,
      available: body.available ?? true,
      preparationTime: body.preparationTime ?? 10,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json({ id: String(result.insertedId) });
  });
}

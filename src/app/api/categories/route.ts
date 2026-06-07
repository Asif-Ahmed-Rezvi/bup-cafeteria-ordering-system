import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { collection, serialize } from "@/lib/mongodb/collections";
import { requireUser, requireRole, HttpError } from "@/server/auth";
import type { Category } from "@/lib/types";

// GET /api/categories?cafeteriaId=...
export async function GET(req: Request) {
  return handle(async () => {
    await requireUser();
    const cafeteriaId = new URL(req.url).searchParams.get("cafeteriaId");
    if (!cafeteriaId) throw new Error("cafeteriaId is required.");
    const categories = await collection("categories");
    const docs = await categories.find({ cafeteriaId }).toArray();
    const list = (docs as Record<string, unknown>[])
      .map((d) => serialize<Category>(d)!)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return NextResponse.json({ categories: list });
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireRole("manager", "superAdmin");
    const body = await req.json();
    const cafeteriaId = String(body?.cafeteriaId ?? "");
    if (!cafeteriaId) throw new Error("cafeteriaId is required.");
    if (!body?.name?.trim()) throw new Error("Name is required.");
    // Managers may only manage their own cafeteria.
    if (user.role === "manager" && user.cafeteriaId !== cafeteriaId)
      throw new HttpError(403, "Outside your cafeteria.");
    const now = new Date();
    const categories = await collection("categories");
    const result = await categories.insertOne({
      cafeteriaId,
      name: String(body.name).trim(),
      description: String(body.description ?? "").trim(),
      active: body.active ?? true,
      sortOrder: body.sortOrder ?? 0,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json({ id: String(result.insertedId) });
  });
}

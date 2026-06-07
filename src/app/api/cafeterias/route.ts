import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { collection, serialize } from "@/lib/mongodb/collections";
import { requireUser, requireRole } from "@/server/auth";
import type { Cafeteria } from "@/lib/types";

// GET /api/cafeterias            -> all (superAdmin)
// GET /api/cafeterias?active=true -> active only (any signed-in user)
export async function GET(req: Request) {
  return handle(async () => {
    const activeOnly = new URL(req.url).searchParams.get("active") === "true";
    const cafeterias = await collection("cafeterias");
    if (activeOnly) {
      await requireUser();
      const docs = await cafeterias.find({ active: true }).toArray();
      const list = (docs as Record<string, unknown>[])
        .map((d) => serialize<Cafeteria>(d)!)
        .sort((a, b) => a.name.localeCompare(b.name));
      return NextResponse.json({ cafeterias: list });
    }
    await requireRole("superAdmin");
    const docs = await cafeterias.find({}).sort({ name: 1 }).toArray();
    return NextResponse.json({
      cafeterias: (docs as Record<string, unknown>[]).map((d) => serialize<Cafeteria>(d)!),
    });
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    await requireRole("superAdmin");
    const body = await req.json();
    if (!body?.name?.trim() || !body?.code?.trim())
      throw new Error("Name and code are required.");
    const now = new Date();
    const cafeterias = await collection("cafeterias");
    const result = await cafeterias.insertOne({
      name: String(body.name).trim(),
      code: String(body.code).trim().toUpperCase(),
      description: String(body.description ?? "").trim(),
      location: String(body.location ?? "").trim(),
      managerId: body.managerId ?? null,
      active: body.active ?? true,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json({ id: String(result.insertedId) });
  });
}

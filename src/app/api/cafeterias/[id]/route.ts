import { NextResponse } from "next/server";
import { handle, jsonOk } from "@/server/http";
import { collection, serialize, toObjectId } from "@/lib/mongodb/collections";
import { requireUser, requireRole, HttpError } from "@/server/auth";
import type { Cafeteria } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireUser();
    const { id } = await params;
    const oid = toObjectId(id);
    if (!oid) throw new HttpError(404, "Cafeteria not found.");
    const cafeterias = await collection("cafeterias");
    const doc = await cafeterias.findOne({ _id: oid });
    if (!doc) throw new HttpError(404, "Cafeteria not found.");
    return NextResponse.json({
      cafeteria: serialize<Cafeteria>(doc as Record<string, unknown>),
    });
  });
}

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    await requireRole("superAdmin");
    const { id } = await params;
    const oid = toObjectId(id);
    if (!oid) throw new HttpError(404, "Cafeteria not found.");
    const body = await req.json();
    const set: Record<string, unknown> = { updatedAt: new Date() };
    if (body.name !== undefined) set.name = String(body.name).trim();
    if (body.code !== undefined) set.code = String(body.code).trim().toUpperCase();
    if (body.description !== undefined)
      set.description = String(body.description).trim();
    if (body.location !== undefined) set.location = String(body.location).trim();
    if (body.managerId !== undefined) set.managerId = body.managerId;
    if (body.active !== undefined) set.active = body.active;
    const cafeterias = await collection("cafeterias");
    await cafeterias.updateOne({ _id: oid }, { $set: set });
    return jsonOk();
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    await requireRole("superAdmin");
    const { id } = await params;
    const oid = toObjectId(id);
    if (!oid) throw new HttpError(404, "Cafeteria not found.");
    const cafeterias = await collection("cafeterias");
    await cafeterias.deleteOne({ _id: oid });
    return jsonOk();
  });
}

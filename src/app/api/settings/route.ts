import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser, requireRole } from "@/server/auth";
import { collection } from "@/lib/mongodb/collections";
import type { SystemSettings } from "@/lib/types";

const SETTINGS_ID = "global";

const DEFAULT_SETTINGS: Omit<SystemSettings, "updatedAt"> = {
  bkashNumber: "",
  nagadNumber: "",
  maintenanceMode: false,
  notificationsEnabled: true,
  serviceChargeEnabled: false,
  serviceChargeAmount: 0,
};

// Stored shape: fixed string _id and a real Date for updatedAt.
interface SettingsDoc extends Omit<SystemSettings, "updatedAt"> {
  _id: string;
  updatedAt: Date;
}

export async function GET() {
  return handle(async () => {
    await requireUser();
    const settings = await collection<SettingsDoc>("systemSettings");
    const doc = await settings.findOne({ _id: SETTINGS_ID });
    if (!doc) return NextResponse.json({ settings: null });
    const { _id: _omit, ...rest } = doc;
    return NextResponse.json({ settings: rest as SystemSettings });
  });
}

export async function PUT(req: Request) {
  return handle(async () => {
    await requireRole("superAdmin");
    const body = await req.json();
    const data: Record<string, unknown> = {};
    for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof typeof DEFAULT_SETTINGS)[]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    const settings = await collection<SettingsDoc>("systemSettings");
    await settings.updateOne(
      { _id: SETTINGS_ID },
      { $set: { ...DEFAULT_SETTINGS, ...data, updatedAt: new Date() } },
      { upsert: true }
    );
    const doc = await settings.findOne({ _id: SETTINGS_ID });
    const { _id: _omit, ...rest } = doc as SettingsDoc;
    return NextResponse.json({ settings: rest as SystemSettings });
  });
}

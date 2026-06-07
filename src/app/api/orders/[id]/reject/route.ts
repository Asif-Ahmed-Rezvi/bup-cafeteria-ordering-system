import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireRole } from "@/server/auth";
import { rejectPayment } from "@/server/payments";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("manager");
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const order = await rejectPayment(id, user, String(body?.reason ?? ""));
    return NextResponse.json({ order });
  });
}

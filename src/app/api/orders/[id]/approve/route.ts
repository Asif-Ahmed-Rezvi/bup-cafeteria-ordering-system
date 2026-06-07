import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireRole } from "@/server/auth";
import { approvePayment } from "@/server/payments";

type Params = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("manager");
    const { id } = await params;
    const order = await approvePayment(id, user);
    return NextResponse.json({ order, pickupToken: order.pickupToken });
  });
}

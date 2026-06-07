import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireRole } from "@/server/auth";
import { cancelOrder } from "@/server/orders";

type Params = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("customer");
    const { id } = await params;
    return NextResponse.json({ order: await cancelOrder(id, user) });
  });
}

import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser, HttpError } from "@/server/auth";
import { getOrderForUser } from "@/server/orders";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser();
    const { id } = await params;
    const order = await getOrderForUser(id, user);
    if (!order) throw new HttpError(404, "Order not found.");
    return NextResponse.json({ order });
  });
}

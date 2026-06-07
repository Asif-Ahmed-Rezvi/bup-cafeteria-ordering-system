import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireRole } from "@/server/auth";
import { advanceKitchenStatus } from "@/server/orders";

type Params = { params: Promise<{ id: string }> };

// Kitchen advances an order one step (approved -> preparing -> ready -> collected).
export async function POST(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("kitchen");
    const { id } = await params;
    return NextResponse.json({ order: await advanceKitchenStatus(id, user) });
  });
}

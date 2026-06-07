import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser, requireRole } from "@/server/auth";
import { listOrdersForUser, createOrder } from "@/server/orders";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    return NextResponse.json({ orders: await listOrdersForUser(user) });
  });
}

// Customers create orders from their cart.
export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireRole("customer");
    const body = await req.json();
    const order = await createOrder(
      {
        cart: body.cart,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        serviceCharge: Number(body.serviceCharge ?? 0),
      },
      user
    );
    return NextResponse.json({ order });
  });
}

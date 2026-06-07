import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser } from "@/server/auth";
import { getCart, clearCart } from "@/server/cart";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    return NextResponse.json({ cart: await getCart(user.uid) });
  });
}

export async function DELETE() {
  return handle(async () => {
    const user = await requireUser();
    return NextResponse.json({ cart: await clearCart(user.uid) });
  });
}

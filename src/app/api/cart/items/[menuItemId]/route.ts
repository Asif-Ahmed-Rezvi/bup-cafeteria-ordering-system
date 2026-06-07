import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser } from "@/server/auth";
import { updateCartItemQuantity, removeCartItem } from "@/server/cart";

type Params = { params: Promise<{ menuItemId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser();
    const { menuItemId } = await params;
    const body = await req.json();
    const quantity = Number(body?.quantity ?? 0);
    const cart = await updateCartItemQuantity(user.uid, menuItemId, quantity);
    return NextResponse.json({ cart });
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser();
    const { menuItemId } = await params;
    const cart = await removeCartItem(user.uid, menuItemId);
    return NextResponse.json({ cart });
  });
}

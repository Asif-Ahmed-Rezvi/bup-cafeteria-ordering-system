import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireUser } from "@/server/auth";
import { addToCart, CrossCafeteriaError } from "@/server/cart";
import type { MenuItem } from "@/lib/types";

// POST /api/cart/items  { item, quantity, force }
export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const body = await req.json();
    const item = body?.item as MenuItem | undefined;
    if (!item?.id) throw new Error("Invalid item.");
    const quantity = Number(body?.quantity ?? 1);
    const force = Boolean(body?.force);
    try {
      const cart = await addToCart(user.uid, item, quantity, force);
      return NextResponse.json({ cart });
    } catch (err) {
      if (err instanceof CrossCafeteriaError) {
        return NextResponse.json(
          { error: err.message, code: "CROSS_CAFETERIA" },
          { status: 409 }
        );
      }
      throw err;
    }
  });
}

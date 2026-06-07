import { NextResponse } from "next/server";
import { handle } from "@/server/http";
import { requireRole } from "@/server/auth";
import { submitPayment } from "@/server/orders";
import { isValidTransactionId } from "@/lib/utils";

type Params = { params: Promise<{ id: string }> };

// Customer submits payment details for their own order.
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireRole("customer");
    const { id } = await params;
    const body = await req.json();
    const paymentMethod = body?.paymentMethod;
    const senderNumber = String(body?.senderNumber ?? "");
    const transactionId = String(body?.transactionId ?? "");
    if (paymentMethod !== "bkash" && paymentMethod !== "nagad")
      throw new Error("Select a valid payment method.");
    if (!isValidTransactionId(transactionId))
      throw new Error("Enter a valid transaction ID.");
    const order = await submitPayment(
      id,
      { paymentMethod, senderNumber, transactionId },
      user
    );
    return NextResponse.json({ order });
  });
}

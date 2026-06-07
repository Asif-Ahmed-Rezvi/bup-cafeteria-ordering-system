import { serverTimestamp, updateDoc } from "firebase/firestore";
import { docRef } from "@/services/firestore";
import { generatePickupToken } from "@/lib/utils";
import { createNotification } from "@/services/notificationService";
import type { Cafeteria, Order } from "@/lib/types";

// Manager approves a submitted payment. Generates the pickup token only now.
export async function approvePayment(
  order: Order,
  cafeteria: Cafeteria,
  managerId: string
): Promise<string> {
  if (order.paymentStatus !== "submitted") {
    throw new Error("Only submitted payments can be approved.");
  }
  const pickupToken = generatePickupToken(cafeteria.code);
  await updateDoc(docRef("orders", order.id), {
    paymentStatus: "approved",
    orderStatus: "payment_approved",
    pickupToken,
    approvedBy: managerId,
    rejectedBy: null,
    rejectionReason: null,
    updatedAt: serverTimestamp(),
  });

  await createNotification({
    userId: order.userId,
    title: "Payment approved",
    message: `Payment for order ${order.orderNumber} was approved. Your pickup token is ${pickupToken}.`,
    type: "payment",
    orderId: order.id,
  });

  return pickupToken;
}

// Manager rejects a submitted payment with a reason.
export async function rejectPayment(
  order: Order,
  managerId: string,
  reason: string
): Promise<void> {
  if (order.paymentStatus !== "submitted") {
    throw new Error("Only submitted payments can be rejected.");
  }
  await updateDoc(docRef("orders", order.id), {
    paymentStatus: "rejected",
    orderStatus: "payment_rejected",
    pickupToken: null,
    rejectedBy: managerId,
    rejectionReason: reason.trim() || "Payment could not be verified.",
    updatedAt: serverTimestamp(),
  });

  await createNotification({
    userId: order.userId,
    title: "Payment rejected",
    message: `Payment for order ${order.orderNumber} was rejected. Reason: ${
      reason.trim() || "Payment could not be verified."
    }`,
    type: "payment",
    orderId: order.id,
  });
}

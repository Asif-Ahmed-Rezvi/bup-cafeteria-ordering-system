import { collection, serialize, toObjectId } from "@/lib/mongodb/collections";
import { generatePickupToken } from "@/lib/utils";
import { createNotification } from "@/server/notifications";
import { HttpError } from "@/server/auth";
import type { AppUser, Cafeteria, Order } from "@/lib/types";

async function loadManagerOrder(
  orderId: string,
  manager: AppUser
): Promise<{ order: Order; cafeteria: Cafeteria }> {
  const oid = toObjectId(orderId);
  if (!oid) throw new HttpError(404, "Order not found.");
  const orders = await collection("orders");
  const doc = await orders.findOne({ _id: oid });
  if (!doc) throw new HttpError(404, "Order not found.");
  const order = serialize<Order>(doc as Record<string, unknown>)!;
  if (order.cafeteriaId !== manager.cafeteriaId)
    throw new HttpError(403, "Order is outside your cafeteria.");

  const cafeterias = await collection("cafeterias");
  const cafDoc = await cafeterias.findOne({ _id: toObjectId(order.cafeteriaId)! });
  if (!cafDoc) throw new HttpError(404, "Cafeteria not found.");
  return { order, cafeteria: serialize<Cafeteria>(cafDoc as Record<string, unknown>)! };
}

// Manager approves a submitted payment. The pickup token is generated only now.
export async function approvePayment(
  orderId: string,
  manager: AppUser
): Promise<Order> {
  const { order, cafeteria } = await loadManagerOrder(orderId, manager);
  if (order.paymentStatus !== "submitted") {
    throw new Error("Only submitted payments can be approved.");
  }
  const pickupToken = generatePickupToken(cafeteria.code);
  const orders = await collection("orders");
  await orders.updateOne(
    { _id: toObjectId(orderId)! },
    {
      $set: {
        paymentStatus: "approved",
        orderStatus: "payment_approved",
        pickupToken,
        approvedBy: manager.uid,
        rejectedBy: null,
        rejectionReason: null,
        updatedAt: new Date(),
      },
    }
  );

  await createNotification({
    userId: order.userId,
    title: "Payment approved",
    message: `Payment for order ${order.orderNumber} was approved. Your pickup token is ${pickupToken}.`,
    type: "payment",
    orderId: order.id,
  });

  const doc = await orders.findOne({ _id: toObjectId(orderId)! });
  return serialize<Order>(doc as Record<string, unknown>)!;
}

// Manager rejects a submitted payment with a reason.
export async function rejectPayment(
  orderId: string,
  manager: AppUser,
  reason: string
): Promise<Order> {
  const { order } = await loadManagerOrder(orderId, manager);
  if (order.paymentStatus !== "submitted") {
    throw new Error("Only submitted payments can be rejected.");
  }
  const finalReason = reason.trim() || "Payment could not be verified.";
  const orders = await collection("orders");
  await orders.updateOne(
    { _id: toObjectId(orderId)! },
    {
      $set: {
        paymentStatus: "rejected",
        orderStatus: "payment_rejected",
        pickupToken: null,
        rejectedBy: manager.uid,
        rejectionReason: finalReason,
        updatedAt: new Date(),
      },
    }
  );

  await createNotification({
    userId: order.userId,
    title: "Payment rejected",
    message: `Payment for order ${order.orderNumber} was rejected. Reason: ${finalReason}`,
    type: "payment",
    orderId: order.id,
  });

  const doc = await orders.findOne({ _id: toObjectId(orderId)! });
  return serialize<Order>(doc as Record<string, unknown>)!;
}

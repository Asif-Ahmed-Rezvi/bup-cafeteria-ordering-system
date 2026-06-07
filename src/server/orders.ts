import {
  collection,
  serialize,
  serializeMany,
  toObjectId,
} from "@/lib/mongodb/collections";
import { generateOrderNumber } from "@/lib/utils";
import { createNotification } from "@/server/notifications";
import { HttpError } from "@/server/auth";
import type {
  AppUser,
  Cart,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
} from "@/lib/types";

async function loadOrderDoc(id: string) {
  const oid = toObjectId(id);
  if (!oid) return null;
  const orders = await collection("orders");
  return orders.findOne({ _id: oid });
}

// Fetch an order the given user is allowed to see.
export async function getOrderForUser(
  id: string,
  user: AppUser
): Promise<Order | null> {
  const doc = await loadOrderDoc(id);
  if (!doc) return null;
  const order = serialize<Order>(doc as Record<string, unknown>)!;
  assertCanView(order, user);
  return order;
}

function assertCanView(order: Order, user: AppUser): void {
  switch (user.role) {
    case "superAdmin":
      return;
    case "customer":
      if (order.userId !== user.uid) throw new HttpError(403, "Not your order.");
      return;
    case "manager":
    case "kitchen":
      if (order.cafeteriaId !== user.cafeteriaId)
        throw new HttpError(403, "Order is outside your cafeteria.");
      return;
  }
}

// List orders scoped to the requesting user's role.
export async function listOrdersForUser(user: AppUser): Promise<Order[]> {
  const orders = await collection("orders");
  let filter: Record<string, unknown> = {};
  if (user.role === "customer") filter = { userId: user.uid };
  else if (user.role === "manager" || user.role === "kitchen") {
    if (!user.cafeteriaId) return [];
    filter = { cafeteriaId: user.cafeteriaId };
  }
  const docs = await orders.find(filter).sort({ createdAt: -1 }).toArray();
  return serializeMany<Order>(docs as Record<string, unknown>[]);
}

export interface CreateOrderInput {
  cart: Cart;
  customerName: string;
  customerPhone: string;
  serviceCharge: number;
}

// Create an order from a cart in the initial pending-payment state.
export async function createOrder(
  input: CreateOrderInput,
  user: AppUser
): Promise<Order> {
  const { cart } = input;
  if (!cart.items.length) throw new Error("Your cart is empty.");
  if (!cart.cafeteriaId)
    throw new Error("Cart is not associated with a cafeteria.");

  const items: OrderItem[] = cart.items.map((i) => ({
    menuItemId: i.menuItemId,
    itemName: i.name,
    unitPrice: i.price,
    quantity: i.quantity,
    totalPrice: i.totalPrice,
  }));

  const subtotal = items.reduce((s, i) => s + i.totalPrice, 0);
  const serviceCharge = Math.max(0, input.serviceCharge || 0);
  const totalAmount = subtotal + serviceCharge;
  const now = new Date();

  const orders = await collection("orders");
  const result = await orders.insertOne({
    orderNumber: generateOrderNumber(),
    cafeteriaId: cart.cafeteriaId,
    userId: user.uid,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    items,
    subtotal,
    serviceCharge,
    totalAmount,
    paymentMethod: null,
    senderNumber: null,
    transactionId: null,
    paymentStatus: "pending",
    pickupToken: null,
    orderStatus: "pending_payment",
    approvedBy: null,
    rejectedBy: null,
    rejectionReason: null,
    createdAt: now,
    updatedAt: now,
  });

  const doc = await orders.findOne({ _id: result.insertedId });
  return serialize<Order>(doc as Record<string, unknown>)!;
}

export interface PaymentSubmission {
  paymentMethod: PaymentMethod;
  senderNumber: string;
  transactionId: string;
}

// Customer submits payment details for their own pending order.
export async function submitPayment(
  orderId: string,
  submission: PaymentSubmission,
  user: AppUser
): Promise<Order> {
  const doc = await loadOrderDoc(orderId);
  if (!doc) throw new HttpError(404, "Order not found.");
  const order = serialize<Order>(doc as Record<string, unknown>)!;
  if (order.userId !== user.uid) throw new HttpError(403, "Not your order.");
  if (
    order.orderStatus !== "pending_payment" &&
    order.orderStatus !== "payment_submitted"
  ) {
    throw new Error("Payment can no longer be submitted for this order.");
  }
  const orders = await collection("orders");
  await orders.updateOne(
    { _id: toObjectId(orderId)! },
    {
      $set: {
        paymentMethod: submission.paymentMethod,
        senderNumber: submission.senderNumber.trim(),
        transactionId: submission.transactionId.trim(),
        paymentStatus: "submitted",
        orderStatus: "payment_submitted",
        updatedAt: new Date(),
      },
    }
  );
  return (await getOrderForUser(orderId, user))!;
}

export async function cancelOrder(
  orderId: string,
  user: AppUser
): Promise<Order> {
  const doc = await loadOrderDoc(orderId);
  if (!doc) throw new HttpError(404, "Order not found.");
  const order = serialize<Order>(doc as Record<string, unknown>)!;
  if (order.userId !== user.uid) throw new HttpError(403, "Not your order.");
  if (
    order.orderStatus !== "pending_payment" &&
    order.orderStatus !== "payment_submitted"
  ) {
    throw new Error("This order can no longer be cancelled.");
  }
  const orders = await collection("orders");
  await orders.updateOne(
    { _id: toObjectId(orderId)! },
    { $set: { orderStatus: "cancelled", updatedAt: new Date() } }
  );
  return (await getOrderForUser(orderId, user))!;
}

// ---- Kitchen workflow transitions ----
type KitchenStatus = Extract<OrderStatus, "preparing" | "ready" | "collected">;

const KITCHEN_NEXT: Partial<Record<OrderStatus, KitchenStatus>> = {
  payment_approved: "preparing",
  preparing: "ready",
  ready: "collected",
};

// Advance an order one step through the kitchen workflow.
export async function advanceKitchenStatus(
  orderId: string,
  user: AppUser
): Promise<Order> {
  const doc = await loadOrderDoc(orderId);
  if (!doc) throw new HttpError(404, "Order not found.");
  const order = serialize<Order>(doc as Record<string, unknown>)!;
  if (order.cafeteriaId !== user.cafeteriaId)
    throw new HttpError(403, "Order is outside your cafeteria.");
  if (order.paymentStatus !== "approved") {
    throw new Error("Only approved orders can be processed.");
  }
  const next = KITCHEN_NEXT[order.orderStatus];
  if (!next) throw new Error("No further kitchen action available.");

  const orders = await collection("orders");
  await orders.updateOne(
    { _id: toObjectId(orderId)! },
    { $set: { orderStatus: next, updatedAt: new Date() } }
  );

  const messages: Record<KitchenStatus, { title: string; message: string }> = {
    preparing: {
      title: "Your order is being prepared",
      message: `Order ${order.orderNumber} is now being prepared.`,
    },
    ready: {
      title: "Your order is ready for pickup",
      message: `Order ${order.orderNumber} is ready. Show token ${order.pickupToken} at the counter.`,
    },
    collected: {
      title: "Order collected",
      message: `Order ${order.orderNumber} has been collected. Enjoy your meal!`,
    },
  };
  await createNotification({
    userId: order.userId,
    title: messages[next].title,
    message: messages[next].message,
    type: "order",
    orderId: order.id,
  });

  return (await getOrderForUser(orderId, user))!;
}

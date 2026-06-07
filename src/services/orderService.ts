import {
  addDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { col, docRef, getOne, withId } from "@/services/firestore";
import { generateOrderNumber } from "@/lib/utils";
import { createNotification } from "@/services/notificationService";
import type {
  Cart,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
} from "@/lib/types";

export interface CreateOrderInput {
  cart: Cart;
  userId: string;
  customerName: string;
  customerPhone: string;
  serviceCharge: number;
}

// Create an order from a cart in the initial pending-payment state.
export async function createOrder(input: CreateOrderInput): Promise<string> {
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

  const ref = await addDoc(col("orders"), {
    orderNumber: generateOrderNumber(),
    cafeteriaId: cart.cafeteriaId,
    userId: input.userId,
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
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return ref.id;
}

export async function getOrder(id: string): Promise<Order | null> {
  return getOne<Order>("orders", id);
}

export function subscribeToOrder(
  id: string,
  cb: (order: Order | null) => void
): Unsubscribe {
  return onSnapshot(
    docRef("orders", id),
    (snap) =>
      cb(snap.exists() ? ({ id: snap.id, ...(snap.data() as object) } as Order) : null),
    () => cb(null)
  );
}

// ---- Customer queries ----
export function subscribeToUserOrders(
  userId: string,
  cb: (orders: Order[]) => void
): Unsubscribe {
  const q = query(
    col("orders"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => withId<Order>(d))),
    () => cb([])
  );
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const snap = await getDocs(
    query(
      col("orders"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    )
  );
  return snap.docs.map((d) => withId<Order>(d));
}

// ---- Cafeteria-scoped queries (manager + kitchen) ----
export function subscribeToCafeteriaOrders(
  cafeteriaId: string,
  cb: (orders: Order[]) => void
): Unsubscribe {
  const q = query(
    col("orders"),
    where("cafeteriaId", "==", cafeteriaId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => withId<Order>(d))),
    () => cb([])
  );
}

export async function getCafeteriaOrders(
  cafeteriaId: string
): Promise<Order[]> {
  const snap = await getDocs(
    query(
      col("orders"),
      where("cafeteriaId", "==", cafeteriaId),
      orderBy("createdAt", "desc")
    )
  );
  return snap.docs.map((d) => withId<Order>(d));
}

export async function getAllOrders(): Promise<Order[]> {
  const snap = await getDocs(query(col("orders"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => withId<Order>(d));
}

// ---- Customer payment submission ----
export interface PaymentSubmission {
  paymentMethod: PaymentMethod;
  senderNumber: string;
  transactionId: string;
}

export async function submitPayment(
  order: Order,
  submission: PaymentSubmission
): Promise<void> {
  if (
    order.orderStatus !== "pending_payment" &&
    order.orderStatus !== "payment_submitted"
  ) {
    throw new Error("Payment can no longer be submitted for this order.");
  }
  await updateDoc(docRef("orders", order.id), {
    paymentMethod: submission.paymentMethod,
    senderNumber: submission.senderNumber.trim(),
    transactionId: submission.transactionId.trim(),
    paymentStatus: "submitted",
    orderStatus: "payment_submitted",
    updatedAt: serverTimestamp(),
  });
}

export async function cancelOrder(order: Order): Promise<void> {
  if (
    order.orderStatus !== "pending_payment" &&
    order.orderStatus !== "payment_submitted"
  ) {
    throw new Error("This order can no longer be cancelled.");
  }
  await updateDoc(docRef("orders", order.id), {
    orderStatus: "cancelled",
    updatedAt: serverTimestamp(),
  });
}

// ---- Kitchen workflow transitions ----
type KitchenStatus = Extract<OrderStatus, "preparing" | "ready" | "collected">;

const KITCHEN_NEXT: Partial<Record<OrderStatus, KitchenStatus>> = {
  payment_approved: "preparing",
  preparing: "ready",
  ready: "collected",
};

export async function advanceKitchenStatus(order: Order): Promise<OrderStatus> {
  const next = KITCHEN_NEXT[order.orderStatus];
  if (!next) throw new Error("No further kitchen action available.");
  return setKitchenStatus(order, next);
}

export async function setKitchenStatus(
  order: Order,
  next: KitchenStatus
): Promise<OrderStatus> {
  if (order.paymentStatus !== "approved") {
    throw new Error("Only approved orders can be processed.");
  }
  await updateDoc(docRef("orders", order.id), {
    orderStatus: next,
    updatedAt: serverTimestamp(),
  });

  const messages: Record<typeof next, { title: string; message: string }> = {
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

  return next;
}

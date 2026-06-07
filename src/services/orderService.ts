import { api } from "@/lib/api/client";
import { poll } from "@/lib/polling";
import type { Cart, Order, OrderStatus, PaymentMethod } from "@/lib/types";

export interface CreateOrderInput {
  cart: Cart;
  userId: string;
  customerName: string;
  customerPhone: string;
  serviceCharge: number;
}

// Create an order from a cart. Returns the new order id.
export async function createOrder(input: CreateOrderInput): Promise<string> {
  const { order } = await api.post<{ order: Order }>("/api/orders", {
    cart: input.cart,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    serviceCharge: input.serviceCharge,
  });
  return order.id;
}

async function listOrders(): Promise<Order[]> {
  const { orders } = await api.get<{ orders: Order[] }>("/api/orders");
  return orders;
}

export async function getAllOrders(): Promise<Order[]> {
  return listOrders();
}

// ---- Live subscriptions (polling). The server scopes results by role, so the
// id arguments are kept only for signature compatibility. ----
export function subscribeToOrder(
  id: string,
  cb: (order: Order | null) => void
): () => void {
  return poll(async () => {
    try {
      const { order } = await api.get<{ order: Order }>(`/api/orders/${id}`);
      return order;
    } catch {
      return null;
    }
  }, cb);
}

export function subscribeToUserOrders(
  _userId: string,
  cb: (orders: Order[]) => void
): () => void {
  return poll(listOrders, cb);
}

export function subscribeToCafeteriaOrders(
  _cafeteriaId: string,
  cb: (orders: Order[]) => void
): () => void {
  return poll(listOrders, cb);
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
  await api.post(`/api/orders/${order.id}/payment`, submission);
}

export async function cancelOrder(order: Order): Promise<void> {
  await api.post(`/api/orders/${order.id}/cancel`);
}

// ---- Kitchen workflow ----
export async function advanceKitchenStatus(order: Order): Promise<OrderStatus> {
  const { order: updated } = await api.post<{ order: Order }>(
    `/api/orders/${order.id}/status`
  );
  return updated.orderStatus;
}

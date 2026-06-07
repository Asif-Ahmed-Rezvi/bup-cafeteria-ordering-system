import { api } from "@/lib/api/client";
import type { Cafeteria, Order } from "@/lib/types";

// Manager approves a submitted payment. Returns the generated pickup token.
// `cafeteria` and `managerId` are kept for signature compatibility; the server
// resolves both from the order and the session.
export async function approvePayment(
  order: Order,
  _cafeteria: Cafeteria,
  _managerId: string
): Promise<string> {
  const { pickupToken } = await api.post<{ pickupToken: string }>(
    `/api/orders/${order.id}/approve`
  );
  return pickupToken;
}

export async function rejectPayment(
  order: Order,
  _managerId: string,
  reason: string
): Promise<void> {
  await api.post(`/api/orders/${order.id}/reject`, { reason });
}

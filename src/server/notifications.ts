import { collection, serializeMany, toObjectId } from "@/lib/mongodb/collections";
import type { AppNotification, NotificationType } from "@/lib/types";

export interface NotificationInput {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  orderId?: string | null;
}

// Create a notification. Called server-side as a side effect of order/payment
// transitions — never directly by the client.
export async function createNotification(
  input: NotificationInput
): Promise<void> {
  const notifications = await collection("notifications");
  await notifications.insertOne({
    userId: input.userId,
    title: input.title,
    message: input.message,
    type: input.type,
    isRead: false,
    orderId: input.orderId ?? null,
    createdAt: new Date(),
  });
}

export async function listNotifications(
  userId: string
): Promise<AppNotification[]> {
  const notifications = await collection("notifications");
  const docs = await notifications
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray();
  return serializeMany<AppNotification>(docs as Record<string, unknown>[]);
}

export async function markRead(id: string, userId: string): Promise<void> {
  const oid = toObjectId(id);
  if (!oid) return;
  const notifications = await collection("notifications");
  await notifications.updateOne({ _id: oid, userId }, { $set: { isRead: true } });
}

export async function markAllRead(userId: string): Promise<void> {
  const notifications = await collection("notifications");
  await notifications.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true } }
  );
}

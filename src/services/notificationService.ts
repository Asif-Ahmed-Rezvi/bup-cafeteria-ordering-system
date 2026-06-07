import { api } from "@/lib/api/client";
import { poll } from "@/lib/polling";
import type { AppNotification } from "@/lib/types";

export function subscribeToNotifications(
  _userId: string,
  cb: (items: AppNotification[]) => void
): () => void {
  return poll(async () => {
    const { notifications } = await api.get<{
      notifications: AppNotification[];
    }>("/api/notifications");
    return notifications;
  }, cb);
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.post(`/api/notifications/${id}/read`);
}

export async function markAllRead(_userId?: string): Promise<void> {
  await api.post("/api/notifications/read-all");
}

import {
  addDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { col, docRef, withId } from "@/services/firestore";
import type { AppNotification, NotificationType } from "@/lib/types";

export interface NotificationInput {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  orderId?: string | null;
}

export async function createNotification(
  input: NotificationInput
): Promise<void> {
  await addDoc(col("notifications"), {
    userId: input.userId,
    title: input.title,
    message: input.message,
    type: input.type,
    isRead: false,
    orderId: input.orderId ?? null,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToNotifications(
  userId: string,
  cb: (items: AppNotification[]) => void
): Unsubscribe {
  const q = query(
    col("notifications"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => withId<AppNotification>(d))),
    () => cb([])
  );
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(docRef("notifications", id), { isRead: true });
}

export async function markAllRead(userId: string): Promise<void> {
  const snap = await getDocs(
    query(
      col("notifications"),
      where("userId", "==", userId),
      where("isRead", "==", false)
    )
  );
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.update(d.ref, { isRead: true }));
  await batch.commit();
}

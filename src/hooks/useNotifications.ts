"use client";

import * as React from "react";
import { useAuth } from "@/context/AuthContext";
import {
  subscribeToNotifications,
  markNotificationRead,
  markAllRead,
} from "@/services/notificationService";
import type { AppNotification } from "@/lib/types";

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = React.useState<AppNotification[]>(
    []
  );
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToNotifications(user.uid, (data) => {
      setNotifications(data);
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const unreadCount = React.useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const markRead = React.useCallback(
    (id: string) => markNotificationRead(id),
    []
  );

  const markAll = React.useCallback(async () => {
    if (user) await markAllRead(user.uid);
  }, [user]);

  return { notifications, unreadCount, loading, markRead, markAll };
}

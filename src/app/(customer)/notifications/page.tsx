"use client";

import Link from "next/link";
import { useNotifications } from "@/hooks/useNotifications";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { formatDate, cn } from "@/lib/utils";
import { Bell, CreditCard, Package, Info, CheckCheck } from "lucide-react";
import type { NotificationType } from "@/lib/types";

const ICONS: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  payment: CreditCard,
  order: Package,
  system: Info,
};

export default function NotificationsPage() {
  const { notifications, loading, unreadCount, markRead, markAll } =
    useNotifications();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAll()}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications"
          description="Updates about your orders and payments will show up here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon = ICONS[n.type] ?? Info;
            const body = (
              <Card
                className={cn(
                  "transition-colors",
                  !n.isRead && "border-primary/40 bg-accent/30"
                )}
              >
                <CardContent className="flex gap-3 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{n.title}</p>
                      {!n.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {n.message}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(n.createdAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );

            return (
              <div
                key={n.id}
                onClick={() => !n.isRead && markRead(n.id)}
                className="cursor-pointer"
              >
                {n.orderId ? (
                  <Link href={`/orders/${n.orderId}`}>{body}</Link>
                ) : (
                  body
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

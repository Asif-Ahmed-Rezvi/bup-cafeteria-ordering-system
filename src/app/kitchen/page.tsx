"use client";

import { useKitchenOrders } from "@/hooks/useKitchenOrders";
import { KitchenOrderCard } from "@/components/kitchen-order-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inbox, Soup, CheckCircle2 } from "lucide-react";
import type { Order } from "@/lib/types";

export default function KitchenBoardPage() {
  const { incoming, preparing, ready, loading } = useKitchenOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Kitchen board</h1>
        <p className="text-muted-foreground">
          Approved orders update here in real time.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          <Column
            title="Incoming"
            icon={<Inbox className="h-4 w-4" />}
            orders={incoming}
            emptyText="No new orders."
          />
          <Column
            title="Preparing"
            icon={<Soup className="h-4 w-4" />}
            orders={preparing}
            emptyText="Nothing cooking."
          />
          <Column
            title="Ready"
            icon={<CheckCircle2 className="h-4 w-4" />}
            orders={ready}
            emptyText="Nothing waiting for pickup."
          />
        </div>
      )}
    </div>
  );
}

function Column({
  title,
  icon,
  orders,
  emptyText,
}: {
  title: string;
  icon: React.ReactNode;
  orders: Order[];
  emptyText: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
        <span className="flex items-center gap-2 font-semibold">
          {icon}
          {title}
        </span>
        <span className="rounded-full bg-background px-2 py-0.5 text-xs font-medium">
          {orders.length}
        </span>
      </div>
      {orders.length === 0 ? (
        <p className="rounded-md border border-dashed py-8 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <KitchenOrderCard key={o.id} order={o} />
          ))}
        </div>
      )}
    </div>
  );
}

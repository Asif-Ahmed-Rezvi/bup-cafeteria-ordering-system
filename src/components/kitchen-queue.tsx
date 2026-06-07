"use client";

import { KitchenOrderCard } from "@/components/kitchen-order-card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ChefHat } from "lucide-react";
import type { Order } from "@/lib/types";

export function KitchenQueue({
  title,
  description,
  orders,
  loading,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  description: string;
  orders: Order[];
  loading: boolean;
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ChefHat className="h-6 w-6" />}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orders.map((o) => (
            <KitchenOrderCard key={o.id} order={o} />
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useOrders } from "@/hooks/useOrders";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Receipt, Ticket, ChevronRight } from "lucide-react";

export default function OrderHistoryPage() {
  const { orders, loading } = useOrders();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">My orders</h1>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No orders yet"
          description="When you place an order it will appear here."
          action={
            <Button asChild>
              <Link href="/cafeterias">Browse cafeterias</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{order.orderNumber}</span>
                      <OrderStatusBadge status={order.orderStatus} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {order.items.length} item
                      {order.items.length > 1 ? "s" : ""} ·{" "}
                      {formatCurrency(order.totalAmount)} ·{" "}
                      {formatDate(order.createdAt)}
                    </p>
                    {order.pickupToken && (
                      <p className="mt-1 flex items-center gap-1 text-sm font-medium text-primary">
                        <Ticket className="h-3.5 w-3.5" />
                        {order.pickupToken}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

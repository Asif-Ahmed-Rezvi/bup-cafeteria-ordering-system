"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/status-badge";
import { useToast } from "@/components/ui/toast";
import { advanceKitchenStatus } from "@/services/orderService";
import { formatDate, firebaseErrorMessage } from "@/lib/utils";
import type { Order } from "@/lib/types";
import { Ticket, ChefHat, CheckCircle2, Soup } from "lucide-react";

const NEXT_LABEL: Partial<Record<Order["orderStatus"], string>> = {
  payment_approved: "Start preparing",
  preparing: "Mark ready",
  ready: "Mark collected",
};

const NEXT_ICON: Partial<
  Record<Order["orderStatus"], React.ComponentType<{ className?: string }>>
> = {
  payment_approved: Soup,
  preparing: CheckCircle2,
  ready: Ticket,
};

// Kitchen-facing order card. Intentionally shows NO payment/financial details
// (no transaction ID, no sender number, no amounts).
export function KitchenOrderCard({ order }: { order: Order }) {
  const toast = useToast();
  const [busy, setBusy] = React.useState(false);
  const label = NEXT_LABEL[order.orderStatus];
  const Icon = NEXT_ICON[order.orderStatus] ?? ChefHat;

  async function advance() {
    setBusy(true);
    try {
      await advanceKitchenStatus(order);
    } catch (err) {
      toast.error("Couldn't update", firebaseErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-lg font-bold tracking-wide text-primary">
            <Ticket className="h-5 w-5" />
            {order.pickupToken ?? order.orderNumber}
          </span>
          <OrderStatusBadge status={order.orderStatus} />
        </div>

        <ul className="space-y-1 text-sm">
          {order.items.map((it) => (
            <li key={it.menuItemId} className="flex justify-between">
              <span>{it.itemName}</span>
              <span className="font-semibold">× {it.quantity}</span>
            </li>
          ))}
        </ul>

        <p className="text-xs text-muted-foreground">
          {order.customerName} · {formatDate(order.createdAt)}
        </p>

        {label && (
          <Button className="w-full" loading={busy} onClick={advance}>
            <Icon className="h-4 w-4" /> {label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

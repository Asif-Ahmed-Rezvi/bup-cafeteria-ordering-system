"use client";

import * as React from "react";
import { useUserRole } from "@/hooks/useUserRole";
import { subscribeToCafeteriaOrders } from "@/services/orderService";
import type { Order, OrderStatus } from "@/lib/types";

// Statuses the kitchen is allowed to see (approved payments only).
const KITCHEN_VISIBLE: OrderStatus[] = [
  "payment_approved",
  "preparing",
  "ready",
  "collected",
];

export function useKitchenOrders() {
  const { cafeteriaId, isKitchen } = useUserRole();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!isKitchen || !cafeteriaId) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToCafeteriaOrders(cafeteriaId, (data) => {
      // Kitchen only ever sees approved/active orders.
      setOrders(
        data.filter(
          (o) =>
            o.paymentStatus === "approved" &&
            KITCHEN_VISIBLE.includes(o.orderStatus)
        )
      );
      setLoading(false);
    });
    return () => unsub();
  }, [cafeteriaId, isKitchen]);

  const incoming = React.useMemo(
    () => orders.filter((o) => o.orderStatus === "payment_approved"),
    [orders]
  );
  const preparing = React.useMemo(
    () => orders.filter((o) => o.orderStatus === "preparing"),
    [orders]
  );
  const ready = React.useMemo(
    () => orders.filter((o) => o.orderStatus === "ready"),
    [orders]
  );
  const collected = React.useMemo(
    () => orders.filter((o) => o.orderStatus === "collected"),
    [orders]
  );

  return { orders, incoming, preparing, ready, collected, loading };
}

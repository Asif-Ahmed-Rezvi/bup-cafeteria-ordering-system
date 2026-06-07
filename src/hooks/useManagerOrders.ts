"use client";

import * as React from "react";
import { useUserRole } from "@/hooks/useUserRole";
import { subscribeToCafeteriaOrders } from "@/services/orderService";
import type { Order } from "@/lib/types";

// Live list of all orders for the manager's assigned cafeteria.
export function useManagerOrders() {
  const { cafeteriaId, isManager } = useUserRole();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!isManager || !cafeteriaId) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToCafeteriaOrders(cafeteriaId, (data) => {
      setOrders(data);
      setLoading(false);
    });
    return () => unsub();
  }, [cafeteriaId, isManager]);

  const pendingPayments = React.useMemo(
    () => orders.filter((o) => o.paymentStatus === "submitted"),
    [orders]
  );

  return { orders, pendingPayments, loading };
}

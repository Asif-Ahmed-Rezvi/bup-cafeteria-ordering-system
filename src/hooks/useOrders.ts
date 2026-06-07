"use client";

import * as React from "react";
import { useAuth } from "@/context/AuthContext";
import { subscribeToUserOrders } from "@/services/orderService";
import type { Order } from "@/lib/types";

// Live list of the current customer's orders.
export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToUserOrders(user.uid, (data) => {
      setOrders(data);
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  return { orders, loading };
}

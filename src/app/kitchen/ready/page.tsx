"use client";

import { useKitchenOrders } from "@/hooks/useKitchenOrders";
import { KitchenQueue } from "@/components/kitchen-queue";

export default function KitchenReadyPage() {
  const { ready, loading } = useKitchenOrders();
  return (
    <KitchenQueue
      title="Ready for pickup"
      description="Orders waiting for the customer to collect."
      orders={ready}
      loading={loading}
      emptyTitle="Nothing ready"
      emptyDescription="Mark a preparing order as ready to see it here."
    />
  );
}

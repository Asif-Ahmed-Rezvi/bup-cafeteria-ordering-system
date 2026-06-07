"use client";

import { useKitchenOrders } from "@/hooks/useKitchenOrders";
import { KitchenQueue } from "@/components/kitchen-queue";

export default function KitchenIncomingPage() {
  const { incoming, loading } = useKitchenOrders();
  return (
    <KitchenQueue
      title="Incoming orders"
      description="Approved orders ready to start preparing."
      orders={incoming}
      loading={loading}
      emptyTitle="No incoming orders"
      emptyDescription="New approved orders will appear here automatically."
    />
  );
}

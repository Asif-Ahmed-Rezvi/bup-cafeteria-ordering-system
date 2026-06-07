"use client";

import { useKitchenOrders } from "@/hooks/useKitchenOrders";
import { KitchenQueue } from "@/components/kitchen-queue";

export default function KitchenHistoryPage() {
  const { collected, loading } = useKitchenOrders();
  return (
    <KitchenQueue
      title="Collected orders"
      description="Completed orders handed to customers."
      orders={collected}
      loading={loading}
      emptyTitle="No collected orders yet"
      emptyDescription="Orders marked as collected will appear here."
    />
  );
}

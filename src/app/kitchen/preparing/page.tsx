"use client";

import { useKitchenOrders } from "@/hooks/useKitchenOrders";
import { KitchenQueue } from "@/components/kitchen-queue";

export default function KitchenPreparingPage() {
  const { preparing, loading } = useKitchenOrders();
  return (
    <KitchenQueue
      title="Preparing"
      description="Orders currently being prepared."
      orders={preparing}
      loading={loading}
      emptyTitle="Nothing being prepared"
      emptyDescription="Start an incoming order to see it here."
    />
  );
}

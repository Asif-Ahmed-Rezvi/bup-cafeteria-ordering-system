"use client";

import * as React from "react";
import { useManagerOrders } from "@/hooks/useManagerOrders";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";
import { ClipboardList, Search, Ticket } from "lucide-react";

const FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All orders" },
  { value: "payment_submitted", label: "Payment submitted" },
  { value: "payment_approved", label: "Approved" },
  { value: "preparing", label: "Preparing" },
  { value: "ready", label: "Ready" },
  { value: "collected", label: "Collected" },
  { value: "payment_rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

export default function ManagerOrdersPage() {
  const { orders, loading } = useManagerOrders();
  const [filter, setFilter] = React.useState("all");
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.orderStatus !== (filter as OrderStatus))
        return false;
      if (!term) return true;
      return (
        o.orderNumber.toLowerCase().includes(term) ||
        o.customerName.toLowerCase().includes(term) ||
        (o.pickupToken ?? "").toLowerCase().includes(term) ||
        (o.transactionId ?? "").toLowerCase().includes(term)
      );
    });
  }, [orders, filter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="text-muted-foreground">
          All orders for your cafeteria, in real time.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search order #, customer, token, TrxID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="sm:w-56"
        >
          {FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No orders found"
          description="Try a different filter or search term."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <Card key={o.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{o.orderNumber}</span>
                    <OrderStatusBadge status={o.orderStatus} />
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {o.customerName} · {o.customerPhone} · {formatDate(o.createdAt)}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {o.items
                      .map((it) => `${it.itemName}×${it.quantity}`)
                      .join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(o.totalAmount)}</p>
                  <div className="mt-1 flex items-center justify-end gap-2">
                    <PaymentStatusBadge status={o.paymentStatus} />
                  </div>
                  {o.pickupToken && (
                    <p className="mt-1 flex items-center justify-end gap-1 text-sm font-medium text-primary">
                      <Ticket className="h-3.5 w-3.5" />
                      {o.pickupToken}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

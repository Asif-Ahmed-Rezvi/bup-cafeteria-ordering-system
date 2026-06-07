"use client";

import * as React from "react";
import { useManagerOrders } from "@/hooks/useManagerOrders";
import { StatCard } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { formatCurrency, toDate } from "@/lib/utils";
import {
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/types";
import { DollarSign, ShoppingBag, XCircle, TrendingUp } from "lucide-react";

type Range = "today" | "7d" | "30d" | "all";

function startOf(range: Range): number {
  if (range === "all") return 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (range === "7d") d.setDate(d.getDate() - 6);
  if (range === "30d") d.setDate(d.getDate() - 29);
  return d.getTime();
}

export default function ManagerReportsPage() {
  const { orders, loading } = useManagerOrders();
  const [range, setRange] = React.useState<Range>("7d");

  const data = React.useMemo(() => {
    const since = startOf(range);
    const inRange = orders.filter(
      (o) => (toDate(o.createdAt)?.getTime() ?? 0) >= since
    );
    const approved = inRange.filter((o) =>
      ["approved"].includes(o.paymentStatus)
    );
    const revenue = approved.reduce((s, o) => s + o.totalAmount, 0);
    const rejected = inRange.filter(
      (o) => o.orderStatus === "payment_rejected"
    ).length;

    const byStatus = inRange.reduce<Record<string, number>>((acc, o) => {
      acc[o.orderStatus] = (acc[o.orderStatus] ?? 0) + 1;
      return acc;
    }, {});

    const itemTally = new Map<string, { qty: number; revenue: number }>();
    approved.forEach((o) =>
      o.items.forEach((it) => {
        const cur = itemTally.get(it.itemName) ?? { qty: 0, revenue: 0 };
        cur.qty += it.quantity;
        cur.revenue += it.totalPrice;
        itemTally.set(it.itemName, cur);
      })
    );
    const topItems = [...itemTally.entries()]
      .sort((a, b) => b[1].qty - a[1].qty)
      .slice(0, 8);

    return {
      total: inRange.length,
      revenue,
      approvedCount: approved.length,
      rejected,
      avgOrder: approved.length ? revenue / approved.length : 0,
      byStatus,
      topItems,
    };
  }, [orders, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-muted-foreground">
            Sales and order performance for your cafeteria.
          </p>
        </div>
        <Select
          value={range}
          onChange={(e) => setRange(e.target.value as Range)}
          className="w-44"
        >
          <option value="today">Today</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="all">All time</option>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue"
          value={loading ? "—" : formatCurrency(data.revenue)}
          icon={DollarSign}
          hint="Approved payments"
        />
        <StatCard
          label="Approved orders"
          value={loading ? "—" : data.approvedCount}
          icon={ShoppingBag}
        />
        <StatCard
          label="Avg. order value"
          value={loading ? "—" : formatCurrency(data.avgOrder)}
          icon={TrendingUp}
        />
        <StatCard
          label="Rejected"
          value={loading ? "—" : data.rejected}
          icon={XCircle}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.keys(data.byStatus).length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No data for this period.
              </p>
            ) : (
              (Object.entries(data.byStatus) as [OrderStatus, number][])
                .sort((a, b) => b[1] - a[1])
                .map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between text-sm"
                  >
                    <span>{ORDER_STATUS_LABELS[status] ?? status}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top selling items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.topItems.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No sales yet for this period.
              </p>
            ) : (
              data.topItems.map(([name, t]) => (
                <div
                  key={name}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="truncate">{name}</span>
                  <span className="text-muted-foreground">
                    {t.qty} sold · {formatCurrency(t.revenue)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

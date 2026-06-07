"use client";

import * as React from "react";
import { getAllOrders } from "@/services/orderService";
import { getCafeterias } from "@/services/cafeteriaService";
import { StatCard } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, toDate } from "@/lib/utils";
import type { Cafeteria, Order } from "@/lib/types";
import { DollarSign, ShoppingBag, CheckCircle2, XCircle } from "lucide-react";

type Range = "today" | "7d" | "30d" | "all";

function startOf(range: Range): number {
  if (range === "all") return 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (range === "7d") d.setDate(d.getDate() - 6);
  if (range === "30d") d.setDate(d.getDate() - 29);
  return d.getTime();
}

export default function SystemReportsPage() {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [cafeterias, setCafeterias] = React.useState<Cafeteria[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [range, setRange] = React.useState<Range>("30d");

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [o, c] = await Promise.all([getAllOrders(), getCafeterias()]);
        if (!cancelled) {
          setOrders(o);
          setCafeterias(c);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const data = React.useMemo(() => {
    const since = startOf(range);
    const inRange = orders.filter(
      (o) => (toDate(o.createdAt)?.getTime() ?? 0) >= since
    );
    const approved = inRange.filter((o) => o.paymentStatus === "approved");
    const revenue = approved.reduce((s, o) => s + o.totalAmount, 0);
    const rejected = inRange.filter(
      (o) => o.orderStatus === "payment_rejected"
    ).length;

    const perCafe = cafeterias.map((c) => {
      const co = inRange.filter((o) => o.cafeteriaId === c.id);
      const rev = co
        .filter((o) => o.paymentStatus === "approved")
        .reduce((s, o) => s + o.totalAmount, 0);
      return { cafeteria: c, count: co.length, revenue: rev };
    });

    return {
      total: inRange.length,
      approved: approved.length,
      revenue,
      rejected,
      perCafe: perCafe.sort((a, b) => b.revenue - a.revenue),
    };
  }, [orders, cafeterias, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">System reports</h1>
          <p className="text-muted-foreground">
            Platform-wide performance across all cafeterias.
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
        />
        <StatCard
          label="Total orders"
          value={loading ? "—" : data.total}
          icon={ShoppingBag}
        />
        <StatCard
          label="Approved"
          value={loading ? "—" : data.approved}
          icon={CheckCircle2}
        />
        <StatCard
          label="Rejected"
          value={loading ? "—" : data.rejected}
          icon={XCircle}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue by cafeteria</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading…
            </p>
          ) : data.perCafe.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No cafeterias yet.
            </p>
          ) : (
            <div className="divide-y">
              {data.perCafe.map(({ cafeteria, count, revenue }) => (
                <div
                  key={cafeteria.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{cafeteria.name}</span>
                    <Badge variant="secondary">{cafeteria.code}</Badge>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold">{formatCurrency(revenue)}</p>
                    <p className="text-muted-foreground">{count} orders</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

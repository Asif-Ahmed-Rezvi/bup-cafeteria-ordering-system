"use client";

import * as React from "react";
import Link from "next/link";
import { useManagerOrders } from "@/hooks/useManagerOrders";
import { StatCard } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate, toDate } from "@/lib/utils";
import {
  CreditCard,
  ClipboardList,
  CheckCircle2,
  DollarSign,
} from "lucide-react";

export default function ManagerDashboard() {
  const { orders, pendingPayments, loading } = useManagerOrders();

  const stats = React.useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const approved = orders.filter((o) => o.paymentStatus === "approved");
    const revenue = approved
      .filter((o) => (toDate(o.createdAt)?.getTime() ?? 0) >= today.getTime())
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const active = orders.filter((o) =>
      ["payment_approved", "preparing", "ready"].includes(o.orderStatus)
    ).length;
    return {
      pending: pendingPayments.length,
      active,
      todayRevenue: revenue,
      total: orders.length,
    };
  }, [orders, pendingPayments]);

  const recent = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your cafeteria&apos;s orders and payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pending payments"
          value={loading ? "—" : stats.pending}
          icon={CreditCard}
          hint="Awaiting your verification"
        />
        <StatCard
          label="Active orders"
          value={loading ? "—" : stats.active}
          icon={ClipboardList}
          hint="Approved / preparing / ready"
        />
        <StatCard
          label="Today's revenue"
          value={loading ? "—" : formatCurrency(stats.todayRevenue)}
          icon={DollarSign}
          hint="Approved orders today"
        />
        <StatCard
          label="Total orders"
          value={loading ? "—" : stats.total}
          icon={CheckCircle2}
        />
      </div>

      {stats.pending > 0 && (
        <Card className="border-primary/40 bg-accent/30">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="font-medium">
                {stats.pending} payment{stats.pending > 1 ? "s" : ""} awaiting
                verification
              </p>
              <p className="text-sm text-muted-foreground">
                Review and approve to generate pickup tokens.
              </p>
            </div>
            <Button asChild>
              <Link href="/manager/payments">Review now</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Recent orders</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/manager/orders">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No orders yet.
            </p>
          ) : (
            <div className="divide-y">
              {recent.map((o) => (
                <Link
                  key={o.id}
                  href="/manager/orders"
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium">{o.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {o.customerName} · {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatCurrency(o.totalAmount)}
                    </p>
                    <OrderStatusBadge status={o.orderStatus} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

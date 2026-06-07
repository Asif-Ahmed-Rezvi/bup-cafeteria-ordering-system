"use client";

import * as React from "react";
import Link from "next/link";
import { getAllOrders } from "@/services/orderService";
import { getCafeterias } from "@/services/cafeteriaService";
import { getAllUsers } from "@/services/userService";
import { StatCard } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { Cafeteria, Order, AppUser } from "@/lib/types";
import { Store, Users, ShoppingBag, DollarSign } from "lucide-react";

export default function AdminDashboard() {
  const [cafeterias, setCafeterias] = React.useState<Cafeteria[]>([]);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [users, setUsers] = React.useState<AppUser[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [c, o, u] = await Promise.all([
          getCafeterias(),
          getAllOrders(),
          getAllUsers(),
        ]);
        if (!cancelled) {
          setCafeterias(c);
          setOrders(o);
          setUsers(u);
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

  const revenue = orders
    .filter((o) => o.paymentStatus === "approved")
    .reduce((s, o) => s + o.totalAmount, 0);
  const activeCafeterias = cafeterias.filter((c) => c.active).length;

  const perCafeteria = React.useMemo(() => {
    return cafeterias.map((c) => {
      const co = orders.filter((o) => o.cafeteriaId === c.id);
      const rev = co
        .filter((o) => o.paymentStatus === "approved")
        .reduce((s, o) => s + o.totalAmount, 0);
      return { cafeteria: c, orders: co.length, revenue: rev };
    });
  }, [cafeterias, orders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform overview</h1>
        <p className="text-muted-foreground">
          Across all BUP cafeterias.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Cafeterias"
          value={loading ? "—" : cafeterias.length}
          icon={Store}
          hint={`${activeCafeterias} active`}
        />
        <StatCard
          label="Users"
          value={loading ? "—" : users.length}
          icon={Users}
        />
        <StatCard
          label="Total orders"
          value={loading ? "—" : orders.length}
          icon={ShoppingBag}
        />
        <StatCard
          label="Total revenue"
          value={loading ? "—" : formatCurrency(revenue)}
          icon={DollarSign}
          hint="Approved payments"
        />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Cafeteria performance</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/cafeterias">Manage</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading…
            </p>
          ) : perCafeteria.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-muted-foreground">
                No cafeterias yet.
              </p>
              <Button asChild className="mt-3" size="sm">
                <Link href="/admin/cafeterias">Create your first cafeteria</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {perCafeteria.map(({ cafeteria, orders: oc, revenue: rev }) => (
                <div
                  key={cafeteria.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{cafeteria.name}</span>
                    <Badge variant="secondary">{cafeteria.code}</Badge>
                    {!cafeteria.active && (
                      <Badge variant="destructive">Inactive</Badge>
                    )}
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold">{formatCurrency(rev)}</p>
                    <p className="text-muted-foreground">{oc} orders</p>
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

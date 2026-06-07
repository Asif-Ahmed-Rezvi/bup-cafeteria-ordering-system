"use client";

import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { useMyCafeteria } from "@/hooks/useMyCafeteria";
import {
  LayoutDashboard,
  CreditCard,
  ClipboardList,
  UtensilsCrossed,
  Tags,
  Users,
  BarChart3,
} from "lucide-react";

const NAV = [
  { href: "/manager", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/manager/payments", label: "Payment Queue", icon: CreditCard },
  { href: "/manager/orders", label: "Orders", icon: ClipboardList },
  { href: "/manager/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/manager/categories", label: "Categories", icon: Tags },
  { href: "/manager/staff", label: "Kitchen Staff", icon: Users },
  { href: "/manager/reports", label: "Reports", icon: BarChart3 },
];

function ManagerInner({ children }: { children: React.ReactNode }) {
  const { cafeteria } = useMyCafeteria();
  return (
    <DashboardShell
      title="Manager"
      subtitle={cafeteria ? `${cafeteria.name} (${cafeteria.code})` : undefined}
      nav={NAV}
    >
      {children}
    </DashboardShell>
  );
}

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allow={["manager"]}>
      <ManagerInner>{children}</ManagerInner>
    </RoleGuard>
  );
}

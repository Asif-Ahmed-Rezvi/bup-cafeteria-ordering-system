"use client";

import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  LayoutDashboard,
  Store,
  Users,
  UserCog,
  BarChart3,
  Settings,
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/cafeterias", label: "Cafeterias", icon: Store },
  { href: "/admin/managers", label: "Manager Assignment", icon: UserCog },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reports", label: "System Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allow={["superAdmin"]}>
      <DashboardShell title="Super Admin" subtitle="BUP Cafeteria platform" nav={NAV}>
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}

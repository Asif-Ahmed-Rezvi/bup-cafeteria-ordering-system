"use client";

import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { useMyCafeteria } from "@/hooks/useMyCafeteria";
import {
  LayoutGrid,
  Inbox,
  Soup,
  CheckCircle2,
  History,
} from "lucide-react";

const NAV = [
  { href: "/kitchen", label: "Board", icon: LayoutGrid, exact: true },
  { href: "/kitchen/incoming", label: "Incoming", icon: Inbox },
  { href: "/kitchen/preparing", label: "Preparing", icon: Soup },
  { href: "/kitchen/ready", label: "Ready", icon: CheckCircle2 },
  { href: "/kitchen/history", label: "Collected", icon: History },
];

function KitchenInner({ children }: { children: React.ReactNode }) {
  const { cafeteria } = useMyCafeteria();
  return (
    <DashboardShell
      title="Kitchen"
      subtitle={cafeteria ? `${cafeteria.name} (${cafeteria.code})` : undefined}
      nav={NAV}
    >
      {children}
    </DashboardShell>
  );
}

export default function KitchenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allow={["kitchen"]}>
      <KitchenInner>{children}</KitchenInner>
    </RoleGuard>
  );
}

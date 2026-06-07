import { RoleGuard } from "@/components/auth/role-guard";
import { CustomerShell } from "@/components/customer-shell";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allow={["customer"]}>
      <CustomerShell>{children}</CustomerShell>
    </RoleGuard>
  );
}

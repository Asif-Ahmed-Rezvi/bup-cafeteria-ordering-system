"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { FullPageSpinner } from "@/components/ui/spinner";
import { ROLE_HOME, type UserRole } from "@/lib/types";

interface RoleGuardProps {
  allow: UserRole[];
  children: React.ReactNode;
}

// Client-side route guard. Enforces authentication + role membership.
// Security is ultimately enforced by Firestore rules; this is for UX/redirects.
export function RoleGuard({ allow, children }: RoleGuardProps) {
  const { user, loading, profileResolved } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (loading || !profileResolved) return;

    if (!user) {
      router.replace("/login");
      return;
    }
    if (!user.isActive) {
      router.replace("/login?deactivated=1");
      return;
    }
    if (!allow.includes(user.role)) {
      // Send the user to their own home rather than a dead end.
      router.replace(ROLE_HOME[user.role]);
    }
  }, [user, loading, profileResolved, allow, router]);

  if (loading || !profileResolved || !user || !allow.includes(user.role)) {
    return <FullPageSpinner label="Checking access…" />;
  }

  // Staff roles must have a cafeteria assignment to function.
  if (
    (user.role === "manager" || user.role === "kitchen") &&
    !user.cafeteriaId
  ) {
    return (
      <div className="container max-w-lg py-20 text-center">
        <h1 className="text-xl font-semibold">No cafeteria assigned</h1>
        <p className="mt-2 text-muted-foreground">
          Your account is not yet assigned to a cafeteria. Please contact a
          super administrator to complete your setup.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

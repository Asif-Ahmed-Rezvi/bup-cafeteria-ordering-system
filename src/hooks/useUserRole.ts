"use client";

import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/types";

interface UseUserRole {
  role: UserRole | null;
  cafeteriaId: string | null;
  isCustomer: boolean;
  isManager: boolean;
  isKitchen: boolean;
  isSuperAdmin: boolean;
  isStaff: boolean;
  loading: boolean;
}

// Convenience accessor for the current user's role and cafeteria scope.
export function useUserRole(): UseUserRole {
  const { user, loading, profileResolved } = useAuth();
  const role = user?.role ?? null;
  return {
    role,
    cafeteriaId: user?.cafeteriaId ?? null,
    isCustomer: role === "customer",
    isManager: role === "manager",
    isKitchen: role === "kitchen",
    isSuperAdmin: role === "superAdmin",
    isStaff: role === "manager" || role === "kitchen" || role === "superAdmin",
    loading: loading || !profileResolved,
  };
}

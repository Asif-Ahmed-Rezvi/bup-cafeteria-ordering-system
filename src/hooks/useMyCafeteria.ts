"use client";

import * as React from "react";
import { useUserRole } from "@/hooks/useUserRole";
import { getCafeteria } from "@/services/cafeteriaService";
import type { Cafeteria } from "@/lib/types";

// Loads the cafeteria assigned to the current manager/kitchen staff member.
export function useMyCafeteria() {
  const { cafeteriaId } = useUserRole();
  const [cafeteria, setCafeteria] = React.useState<Cafeteria | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    if (!cafeteriaId) {
      setCafeteria(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getCafeteria(cafeteriaId)
      .then((c) => {
        if (!cancelled) setCafeteria(c);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cafeteriaId]);

  return { cafeteria, cafeteriaId, loading };
}

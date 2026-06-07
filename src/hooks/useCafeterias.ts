"use client";

import * as React from "react";
import {
  getCafeterias,
  getActiveCafeterias,
} from "@/services/cafeteriaService";
import type { Cafeteria } from "@/lib/types";

export function useCafeterias(activeOnly = false) {
  const [cafeterias, setCafeterias] = React.useState<Cafeteria[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const reload = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = activeOnly
        ? await getActiveCafeterias()
        : await getCafeterias();
      setCafeterias(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load cafeterias.");
    } finally {
      setLoading(false);
    }
  }, [activeOnly]);

  React.useEffect(() => {
    void reload();
  }, [reload]);

  return { cafeterias, loading, error, reload };
}

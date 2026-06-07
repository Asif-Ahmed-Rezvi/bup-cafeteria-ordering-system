"use client";

import * as React from "react";
import { getMenuItemsByCafeteria } from "@/services/menuService";
import { getCategoriesByCafeteria } from "@/services/categoryService";
import type { Category, MenuItem } from "@/lib/types";

export function useMenuItems(cafeteriaId: string | null) {
  const [items, setItems] = React.useState<MenuItem[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const reload = React.useCallback(async () => {
    if (!cafeteriaId) {
      setItems([]);
      setCategories([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [menu, cats] = await Promise.all([
        getMenuItemsByCafeteria(cafeteriaId),
        getCategoriesByCafeteria(cafeteriaId),
      ]);
      setItems(menu);
      setCategories(cats);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load menu.");
    } finally {
      setLoading(false);
    }
  }, [cafeteriaId]);

  React.useEffect(() => {
    void reload();
  }, [reload]);

  return { items, categories, loading, error, reload };
}

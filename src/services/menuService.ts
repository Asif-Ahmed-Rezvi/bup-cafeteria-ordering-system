import { api } from "@/lib/api/client";
import type { MenuItem } from "@/lib/types";

export async function getMenuItemsByCafeteria(
  cafeteriaId: string
): Promise<MenuItem[]> {
  const { menuItems } = await api.get<{ menuItems: MenuItem[] }>(
    `/api/menu-items?cafeteriaId=${encodeURIComponent(cafeteriaId)}`
  );
  return menuItems;
}

export interface MenuItemInput {
  cafeteriaId: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl?: string | null;
  price: number;
  available?: boolean;
  preparationTime?: number;
}

export async function createMenuItem(input: MenuItemInput): Promise<string> {
  const { id } = await api.post<{ id: string }>("/api/menu-items", input);
  return id;
}

export async function updateMenuItem(
  id: string,
  data: Partial<Omit<MenuItemInput, "cafeteriaId">>
): Promise<void> {
  await api.patch(`/api/menu-items/${id}`, data);
}

export async function setMenuItemAvailable(
  id: string,
  available: boolean
): Promise<void> {
  await api.patch(`/api/menu-items/${id}`, { available });
}

export async function deleteMenuItem(id: string): Promise<void> {
  await api.del(`/api/menu-items/${id}`);
}

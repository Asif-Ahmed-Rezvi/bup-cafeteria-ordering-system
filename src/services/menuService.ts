import {
  addDoc,
  deleteDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { col, docRef, getOne, withId } from "@/services/firestore";
import type { MenuItem } from "@/lib/types";

export async function getMenuItemsByCafeteria(
  cafeteriaId: string
): Promise<MenuItem[]> {
  const snap = await getDocs(
    query(col("menuItems"), where("cafeteriaId", "==", cafeteriaId))
  );
  return snap.docs
    .map((d) => withId<MenuItem>(d))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getMenuItem(id: string): Promise<MenuItem | null> {
  return getOne<MenuItem>("menuItems", id);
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
  if (input.price <= 0) throw new Error("Price must be a positive number.");
  const ref = await addDoc(col("menuItems"), {
    cafeteriaId: input.cafeteriaId,
    categoryId: input.categoryId,
    name: input.name.trim(),
    description: input.description.trim(),
    imageUrl: input.imageUrl ?? null,
    price: input.price,
    available: input.available ?? true,
    preparationTime: input.preparationTime ?? 10,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateMenuItem(
  id: string,
  data: Partial<Omit<MenuItemInput, "cafeteriaId">>
): Promise<void> {
  if (data.price !== undefined && data.price <= 0) {
    throw new Error("Price must be a positive number.");
  }
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.categoryId !== undefined) payload.categoryId = data.categoryId;
  if (data.name !== undefined) payload.name = data.name.trim();
  if (data.description !== undefined) payload.description = data.description.trim();
  if (data.imageUrl !== undefined) payload.imageUrl = data.imageUrl;
  if (data.price !== undefined) payload.price = data.price;
  if (data.available !== undefined) payload.available = data.available;
  if (data.preparationTime !== undefined)
    payload.preparationTime = data.preparationTime;
  await updateDoc(docRef("menuItems", id), payload);
}

export async function setMenuItemAvailable(
  id: string,
  available: boolean
): Promise<void> {
  await updateDoc(docRef("menuItems", id), {
    available,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMenuItem(id: string): Promise<void> {
  await deleteDoc(docRef("menuItems", id));
}

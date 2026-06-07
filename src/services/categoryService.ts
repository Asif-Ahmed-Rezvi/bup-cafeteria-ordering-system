import {
  addDoc,
  deleteDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { col, docRef, withId } from "@/services/firestore";
import type { Category } from "@/lib/types";

export async function getCategoriesByCafeteria(
  cafeteriaId: string
): Promise<Category[]> {
  const snap = await getDocs(
    query(col("categories"), where("cafeteriaId", "==", cafeteriaId))
  );
  return snap.docs
    .map((d) => withId<Category>(d))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export interface CategoryInput {
  cafeteriaId: string;
  name: string;
  description: string;
  active?: boolean;
  sortOrder?: number;
}

export async function createCategory(input: CategoryInput): Promise<string> {
  const ref = await addDoc(col("categories"), {
    cafeteriaId: input.cafeteriaId,
    name: input.name.trim(),
    description: input.description.trim(),
    active: input.active ?? true,
    sortOrder: input.sortOrder ?? 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCategory(
  id: string,
  data: Partial<Omit<CategoryInput, "cafeteriaId">>
): Promise<void> {
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.name !== undefined) payload.name = data.name.trim();
  if (data.description !== undefined) payload.description = data.description.trim();
  if (data.active !== undefined) payload.active = data.active;
  if (data.sortOrder !== undefined) payload.sortOrder = data.sortOrder;
  await updateDoc(docRef("categories", id), payload);
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(docRef("categories", id));
}

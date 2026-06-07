import { api } from "@/lib/api/client";
import type { Category } from "@/lib/types";

export async function getCategoriesByCafeteria(
  cafeteriaId: string
): Promise<Category[]> {
  const { categories } = await api.get<{ categories: Category[] }>(
    `/api/categories?cafeteriaId=${encodeURIComponent(cafeteriaId)}`
  );
  return categories;
}

export interface CategoryInput {
  cafeteriaId: string;
  name: string;
  description: string;
  active?: boolean;
  sortOrder?: number;
}

export async function createCategory(input: CategoryInput): Promise<string> {
  const { id } = await api.post<{ id: string }>("/api/categories", input);
  return id;
}

export async function updateCategory(
  id: string,
  data: Partial<Omit<CategoryInput, "cafeteriaId">>
): Promise<void> {
  await api.patch(`/api/categories/${id}`, data);
}

export async function deleteCategory(id: string): Promise<void> {
  await api.del(`/api/categories/${id}`);
}

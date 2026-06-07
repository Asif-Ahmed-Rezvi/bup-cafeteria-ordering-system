import { api } from "@/lib/api/client";
import type { Cafeteria } from "@/lib/types";

export async function getCafeterias(): Promise<Cafeteria[]> {
  const { cafeterias } = await api.get<{ cafeterias: Cafeteria[] }>(
    "/api/cafeterias"
  );
  return cafeterias;
}

export async function getActiveCafeterias(): Promise<Cafeteria[]> {
  const { cafeterias } = await api.get<{ cafeterias: Cafeteria[] }>(
    "/api/cafeterias?active=true"
  );
  return cafeterias;
}

export async function getCafeteria(id: string): Promise<Cafeteria | null> {
  const { cafeteria } = await api.get<{ cafeteria: Cafeteria | null }>(
    `/api/cafeterias/${id}`
  );
  return cafeteria;
}

export interface CafeteriaInput {
  name: string;
  code: string;
  description: string;
  location: string;
  managerId?: string | null;
  active?: boolean;
}

export async function createCafeteria(input: CafeteriaInput): Promise<string> {
  const { id } = await api.post<{ id: string }>("/api/cafeterias", input);
  return id;
}

export async function updateCafeteria(
  id: string,
  data: Partial<CafeteriaInput>
): Promise<void> {
  await api.patch(`/api/cafeterias/${id}`, data);
}

export async function setCafeteriaActive(
  id: string,
  active: boolean
): Promise<void> {
  await api.patch(`/api/cafeterias/${id}`, { active });
}

export async function assignManager(
  cafeteriaId: string,
  managerId: string | null
): Promise<void> {
  await api.patch(`/api/cafeterias/${cafeteriaId}`, { managerId });
}

export async function deleteCafeteria(id: string): Promise<void> {
  await api.del(`/api/cafeterias/${id}`);
}

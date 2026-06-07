import {
  addDoc,
  deleteDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { col, docRef, getOne, withId } from "@/services/firestore";
import type { Cafeteria } from "@/lib/types";

export async function getCafeterias(): Promise<Cafeteria[]> {
  const snap = await getDocs(
    query(col("cafeterias"), orderBy("name", "asc"))
  );
  return snap.docs.map((d) => withId<Cafeteria>(d));
}

export async function getActiveCafeterias(): Promise<Cafeteria[]> {
  const snap = await getDocs(
    query(col("cafeterias"), where("active", "==", true))
  );
  return snap.docs
    .map((d) => withId<Cafeteria>(d))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCafeteria(id: string): Promise<Cafeteria | null> {
  return getOne<Cafeteria>("cafeterias", id);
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
  const ref = await addDoc(col("cafeterias"), {
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
    description: input.description.trim(),
    location: input.location.trim(),
    managerId: input.managerId ?? null,
    active: input.active ?? true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCafeteria(
  id: string,
  data: Partial<CafeteriaInput>
): Promise<void> {
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.name !== undefined) payload.name = data.name.trim();
  if (data.code !== undefined) payload.code = data.code.trim().toUpperCase();
  if (data.description !== undefined) payload.description = data.description.trim();
  if (data.location !== undefined) payload.location = data.location.trim();
  if (data.managerId !== undefined) payload.managerId = data.managerId;
  if (data.active !== undefined) payload.active = data.active;
  await updateDoc(docRef("cafeterias", id), payload);
}

export async function setCafeteriaActive(
  id: string,
  active: boolean
): Promise<void> {
  await updateDoc(docRef("cafeterias", id), {
    active,
    updatedAt: serverTimestamp(),
  });
}

export async function assignManager(
  cafeteriaId: string,
  managerId: string | null
): Promise<void> {
  await updateDoc(docRef("cafeterias", cafeteriaId), {
    managerId,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCafeteria(id: string): Promise<void> {
  await deleteDoc(docRef("cafeterias", id));
}

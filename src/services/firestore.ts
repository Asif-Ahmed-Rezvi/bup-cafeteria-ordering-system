import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";

// Collection name constants — single source of truth.
export const COLLECTIONS = {
  users: "users",
  cafeterias: "cafeterias",
  categories: "categories",
  menuItems: "menuItems",
  carts: "carts",
  orders: "orders",
  notifications: "notifications",
  systemSettings: "systemSettings",
} as const;

export const col = (name: keyof typeof COLLECTIONS) =>
  collection(db, COLLECTIONS[name]);

export const docRef = (name: keyof typeof COLLECTIONS, id: string) =>
  doc(db, COLLECTIONS[name], id);

// Map a snapshot to a typed object including its id.
export function withId<T>(snap: QueryDocumentSnapshot<DocumentData>): T {
  return { id: snap.id, ...(snap.data() as object) } as T;
}

export async function getOne<T>(
  name: keyof typeof COLLECTIONS,
  id: string
): Promise<T | null> {
  const snap = await getDoc(docRef(name, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as object) } as T;
}

export async function getList<T>(
  name: keyof typeof COLLECTIONS
): Promise<T[]> {
  const snap = await getDocs(col(name));
  return snap.docs.map((d) => withId<T>(d));
}

export { query, where, orderBy };

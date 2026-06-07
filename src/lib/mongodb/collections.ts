import { ObjectId, type Collection, type Document } from "mongodb";
import { getDb } from "@/lib/mongodb/client";

// Collection name constants — single source of truth (server-side).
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

export async function collection<T extends Document = Document>(
  name: keyof typeof COLLECTIONS
): Promise<Collection<T>> {
  const db = await getDb();
  return db.collection<T>(COLLECTIONS[name]);
}

// Parse a string id into an ObjectId, returning null when it isn't a valid one
// (so callers can treat it as "not found" rather than throwing).
export function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

// Map a Mongo document (`_id: ObjectId`) to the API shape (`id: string`),
// recursively leaving everything else intact. Dates are left as Date objects;
// NextResponse.json serializes them to ISO strings at the boundary.
export function serialize<T = Record<string, unknown>>(
  doc: Record<string, unknown> | null
): T | null {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: String(_id), ...rest } as T;
}

export function serializeMany<T = Record<string, unknown>>(
  docs: Record<string, unknown>[]
): T[] {
  return docs.map((d) => serialize<T>(d)!);
}

export { ObjectId };

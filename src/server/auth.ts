import { collection, toObjectId } from "@/lib/mongodb/collections";
import { getSessionUid } from "@/lib/auth/session";
import type { AppUser, UserRole } from "@/lib/types";

// Server-side user record: the public AppUser fields plus the password hash,
// which never leaves the server.
export interface DbUser extends Omit<AppUser, "uid" | "createdAt" | "updatedAt"> {
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

// Strip server-only fields and map _id -> uid for the client.
export function serializeUser(doc: Record<string, unknown> | null): AppUser | null {
  if (!doc) return null;
  const { _id, passwordHash: _ph, ...rest } = doc;
  return { uid: String(_id), ...rest } as AppUser;
}

// Thrown by guards; route handlers translate it into an HTTP status.
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

// Resolve the currently authenticated user from the session cookie, or null.
export async function getCurrentUser(): Promise<AppUser | null> {
  const uid = await getSessionUid();
  if (!uid) return null;
  const oid = toObjectId(uid);
  if (!oid) return null;
  const users = await collection("users");
  const doc = await users.findOne({ _id: oid });
  const user = serializeUser(doc as Record<string, unknown> | null);
  if (!user || !user.isActive) return null;
  return user;
}

// Require an authenticated, active user.
export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "You must be signed in.");
  return user;
}

// Require the user to hold one of the given roles.
export async function requireRole(...roles: UserRole[]): Promise<AppUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    throw new HttpError(403, "You don't have permission to do this.");
  }
  return user;
}

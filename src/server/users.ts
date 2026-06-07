import { collection, toObjectId } from "@/lib/mongodb/collections";
import { hashPassword } from "@/lib/auth/password";
import { serializeUser, HttpError, type DbUser } from "@/server/auth";
import type { AppUser, UserRole } from "@/lib/types";

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

// Register a new customer account. Returns the created user (without hash).
export async function registerCustomer(input: RegisterInput): Promise<AppUser> {
  const email = input.email.trim().toLowerCase();
  const users = await collection("users");
  const existing = await users.findOne({ email });
  if (existing) throw new Error("An account with this email already exists.");

  const now = new Date();
  const doc: DbUser = {
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    role: "customer",
    cafeteriaId: null,
    profileImage: null,
    notificationToken: null,
    isActive: true,
    passwordHash: await hashPassword(input.password),
    createdAt: now,
    updatedAt: now,
  };
  const result = await users.insertOne(doc as Record<string, unknown>);
  const created = await users.findOne({ _id: result.insertedId });
  return serializeUser(created as Record<string, unknown>)!;
}

export interface CreateStaffInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Extract<UserRole, "kitchen" | "manager">;
  cafeteriaId: string;
}

// Create a staff (kitchen/manager) account. Replaces the old Firebase
// secondary-app trick — here it's just a server-side insert.
export async function createStaffAccount(
  input: CreateStaffInput
): Promise<AppUser> {
  const email = input.email.trim().toLowerCase();
  const users = await collection("users");
  const existing = await users.findOne({ email });
  if (existing) throw new Error("An account with this email already exists.");

  const now = new Date();
  const doc: DbUser = {
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    role: input.role,
    cafeteriaId: input.cafeteriaId,
    profileImage: null,
    notificationToken: null,
    isActive: true,
    passwordHash: await hashPassword(input.password),
    createdAt: now,
    updatedAt: now,
  };
  const result = await users.insertOne(doc as Record<string, unknown>);
  const created = await users.findOne({ _id: result.insertedId });
  return serializeUser(created as Record<string, unknown>)!;
}

export async function listAllUsers(): Promise<AppUser[]> {
  const users = await collection("users");
  const docs = await users.find({}).sort({ createdAt: -1 }).toArray();
  return (docs as Record<string, unknown>[]).map((d) => serializeUser(d)!);
}

export async function listCafeteriaStaff(
  cafeteriaId: string
): Promise<AppUser[]> {
  const users = await collection("users");
  const docs = await users
    .find({ cafeteriaId, role: { $in: ["kitchen", "manager"] } })
    .toArray();
  return (docs as Record<string, unknown>[]).map((d) => serializeUser(d)!);
}

export async function updateProfile(
  uid: string,
  data: Partial<Pick<AppUser, "name" | "phone" | "profileImage" | "notificationToken">>
): Promise<void> {
  const oid = toObjectId(uid);
  if (!oid) throw new HttpError(404, "User not found.");
  const users = await collection("users");
  await users.updateOne({ _id: oid }, { $set: { ...data, updatedAt: new Date() } });
}

export async function adminUpdateUser(
  uid: string,
  data: Partial<Pick<AppUser, "role" | "cafeteriaId" | "isActive" | "name" | "phone">>
): Promise<void> {
  const oid = toObjectId(uid);
  if (!oid) throw new HttpError(404, "User not found.");
  const users = await collection("users");
  await users.updateOne({ _id: oid }, { $set: { ...data, updatedAt: new Date() } });
}

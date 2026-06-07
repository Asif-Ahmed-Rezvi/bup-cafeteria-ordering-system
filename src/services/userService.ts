import { api } from "@/lib/api/client";
import type { AppUser } from "@/lib/types";

export async function getAllUsers(): Promise<AppUser[]> {
  const { users } = await api.get<{ users: AppUser[] }>("/api/users");
  return users;
}

// Kitchen + manager staff belonging to a specific cafeteria.
export async function getCafeteriaStaff(
  cafeteriaId: string
): Promise<AppUser[]> {
  const { users } = await api.get<{ users: AppUser[] }>(
    `/api/users?cafeteriaId=${encodeURIComponent(cafeteriaId)}`
  );
  return users;
}

// Current user updates their own profile.
export async function updateUserProfile(
  _uid: string,
  data: Partial<Pick<AppUser, "name" | "phone" | "profileImage" | "notificationToken">>
): Promise<void> {
  await api.patch("/api/users/me", data);
}

// Super admin: change a user's role / cafeteria assignment / active state.
export async function adminUpdateUser(
  uid: string,
  data: Partial<Pick<AppUser, "role" | "cafeteriaId" | "isActive" | "name" | "phone">>
): Promise<void> {
  await api.patch(`/api/users/${uid}`, data);
}

export async function setUserActive(
  uid: string,
  isActive: boolean
): Promise<void> {
  await api.patch(`/api/users/${uid}`, { isActive });
}

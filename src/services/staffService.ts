import { api } from "@/lib/api/client";
import type { AppUser, UserRole } from "@/lib/types";

export interface CreateStaffInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Extract<UserRole, "kitchen" | "manager">;
  cafeteriaId: string;
}

// Create a staff account. Returns the new user's uid.
export async function createStaffAccount(
  input: CreateStaffInput
): Promise<string> {
  const { user } = await api.post<{ user: AppUser }>("/api/staff", input);
  return user.uid;
}

import { api } from "@/lib/api/client";
import type { AppUser } from "@/lib/types";

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

// Register a new customer. The server creates the account and a session cookie.
export async function registerCustomer(
  input: RegisterInput
): Promise<AppUser> {
  const { user } = await api.post<{ user: AppUser }>("/api/auth/register", input);
  return user;
}

export async function login(email: string, password: string): Promise<AppUser> {
  const { user } = await api.post<{ user: AppUser }>("/api/auth/login", {
    email,
    password,
  });
  return user;
}

export async function logout(): Promise<void> {
  await api.post("/api/auth/logout");
}

// Password reset by email isn't available without an email provider. Kept so
// the forgot-password screen still functions; it surfaces a clear message.
export async function resetPassword(_email: string): Promise<void> {
  throw new Error(
    "Password reset by email isn't available. Please contact an administrator to reset your password."
  );
}

import { initializeApp, deleteApp, getApps } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";
import { firebaseApp } from "@/lib/firebase/config";
import { upsertStaffProfile } from "@/services/userService";
import type { UserRole } from "@/lib/types";

export interface CreateStaffInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Extract<UserRole, "kitchen" | "manager">;
  cafeteriaId: string;
}

// Create a staff Auth account WITHOUT signing out the current admin/manager.
// A secondary Firebase app instance holds the new user's auth session, then is
// torn down. The Firestore profile doc is written by the current user (whose
// permissions are enforced by security rules).
export async function createStaffAccount(
  input: CreateStaffInput
): Promise<string> {
  const secondaryName = `staff-creator-${Date.now()}`;
  const secondary = initializeApp(
    (firebaseApp.options as object) ?? {},
    secondaryName
  );
  try {
    const secondaryAuth = getAuth(secondary);
    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      input.email.trim(),
      input.password
    );
    await updateProfile(cred.user, { displayName: input.name.trim() });

    // Write the profile using the PRIMARY app (current admin/manager auth).
    await upsertStaffProfile(cred.user.uid, {
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      role: input.role,
      cafeteriaId: input.cafeteriaId,
    });

    await signOut(secondaryAuth);
    return cred.user.uid;
  } finally {
    // Clean up the secondary app so it doesn't leak.
    if (getApps().some((a) => a.name === secondaryName)) {
      await deleteApp(secondary).catch(() => {});
    }
  }
}

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { serverTimestamp, setDoc, Timestamp } from "firebase/firestore";
import { auth } from "@/lib/firebase/config";
import { docRef, getOne } from "@/services/firestore";
import type { AppUser } from "@/lib/types";

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

// Register a new customer: create the Auth account and the Firestore profile.
export async function registerCustomer(
  input: RegisterInput
): Promise<AppUser> {
  const cred = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password
  );
  await updateProfile(cred.user, { displayName: input.name.trim() });

  const profile: Omit<AppUser, "createdAt" | "updatedAt"> & {
    createdAt: unknown;
    updatedAt: unknown;
  } = {
    uid: cred.user.uid,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    role: "customer",
    cafeteriaId: null,
    profileImage: null,
    notificationToken: null,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(docRef("users", cred.user.uid), profile);
  // Return an optimistic copy with a client timestamp for immediate use.
  return { ...profile, createdAt: Timestamp.now(), updatedAt: Timestamp.now() } as AppUser;
}

export async function login(email: string, password: string): Promise<AppUser> {
  const cred = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  const profile = await getOne<AppUser>("users", cred.user.uid);
  if (!profile) {
    throw new Error(
      "Your account profile is missing. Please contact an administrator."
    );
  }
  if (!profile.isActive) {
    await fbSignOut(auth);
    throw new Error("Your account has been deactivated.");
  }
  return profile;
}

export async function logout(): Promise<void> {
  await fbSignOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export function currentFirebaseUser(): FirebaseUser | null {
  return auth.currentUser;
}

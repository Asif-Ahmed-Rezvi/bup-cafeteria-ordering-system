import {
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  updateDoc,
  setDoc,
} from "firebase/firestore";
import { col, docRef, getOne, withId } from "@/services/firestore";
import type { AppUser, UserRole } from "@/lib/types";

export async function getUser(uid: string): Promise<AppUser | null> {
  return getOne<AppUser>("users", uid);
}

export async function getAllUsers(): Promise<AppUser[]> {
  const snap = await getDocs(query(col("users"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => withId<AppUser>(d));
}

export async function getUsersByRole(role: UserRole): Promise<AppUser[]> {
  const snap = await getDocs(query(col("users"), where("role", "==", role)));
  return snap.docs.map((d) => withId<AppUser>(d));
}

// Kitchen + manager staff belonging to a specific cafeteria.
export async function getCafeteriaStaff(
  cafeteriaId: string
): Promise<AppUser[]> {
  const snap = await getDocs(
    query(col("users"), where("cafeteriaId", "==", cafeteriaId))
  );
  return snap.docs
    .map((d) => withId<AppUser>(d))
    .filter((u) => u.role === "kitchen" || u.role === "manager");
}

export async function updateUserProfile(
  uid: string,
  data: Partial<Pick<AppUser, "name" | "phone" | "profileImage" | "notificationToken">>
): Promise<void> {
  await updateDoc(docRef("users", uid), { ...data, updatedAt: serverTimestamp() });
}

// Super admin: change a user's role / cafeteria assignment / active state.
export async function adminUpdateUser(
  uid: string,
  data: Partial<Pick<AppUser, "role" | "cafeteriaId" | "isActive" | "name" | "phone">>
): Promise<void> {
  await updateDoc(docRef("users", uid), { ...data, updatedAt: serverTimestamp() });
}

export async function setUserActive(
  uid: string,
  isActive: boolean
): Promise<void> {
  await updateDoc(docRef("users", uid), {
    isActive,
    updatedAt: serverTimestamp(),
  });
}

// Create a staff profile document for an already-created Auth user (used by
// super admin / manager flows where the Auth account exists separately).
export async function upsertStaffProfile(
  uid: string,
  data: {
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    cafeteriaId: string | null;
  }
): Promise<void> {
  await setDoc(
    docRef("users", uid),
    {
      uid,
      ...data,
      profileImage: null,
      notificationToken: null,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

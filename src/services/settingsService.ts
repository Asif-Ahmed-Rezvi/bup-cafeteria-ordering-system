import {
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { docRef } from "@/services/firestore";
import type { SystemSettings } from "@/lib/types";

const SETTINGS_DOC = "global";

export const DEFAULT_SETTINGS: Omit<SystemSettings, "updatedAt"> = {
  bkashNumber: "",
  nagadNumber: "",
  maintenanceMode: false,
  notificationsEnabled: true,
  serviceChargeEnabled: false,
  serviceChargeAmount: 0,
};

export async function getSettings(): Promise<SystemSettings | null> {
  const snap = await getDoc(docRef("systemSettings", SETTINGS_DOC));
  if (!snap.exists()) return null;
  return snap.data() as SystemSettings;
}

export function subscribeToSettings(
  cb: (settings: SystemSettings | null) => void
): Unsubscribe {
  return onSnapshot(
    docRef("systemSettings", SETTINGS_DOC),
    (snap) => cb(snap.exists() ? (snap.data() as SystemSettings) : null),
    () => cb(null)
  );
}

export async function saveSettings(
  data: Partial<Omit<SystemSettings, "updatedAt">>
): Promise<void> {
  await setDoc(
    docRef("systemSettings", SETTINGS_DOC),
    { ...DEFAULT_SETTINGS, ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// Effective service charge to apply to a new order given current settings.
export function effectiveServiceCharge(
  settings: SystemSettings | null
): number {
  if (!settings || !settings.serviceChargeEnabled) return 0;
  return Math.max(0, settings.serviceChargeAmount || 0);
}

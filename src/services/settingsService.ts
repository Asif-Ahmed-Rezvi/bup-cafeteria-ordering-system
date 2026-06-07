import { api } from "@/lib/api/client";
import type { SystemSettings } from "@/lib/types";

export const DEFAULT_SETTINGS: Omit<SystemSettings, "updatedAt"> = {
  bkashNumber: "",
  nagadNumber: "",
  maintenanceMode: false,
  notificationsEnabled: true,
  serviceChargeEnabled: false,
  serviceChargeAmount: 0,
};

export async function getSettings(): Promise<SystemSettings | null> {
  const { settings } = await api.get<{ settings: SystemSettings | null }>(
    "/api/settings"
  );
  return settings;
}

export async function saveSettings(
  data: Partial<Omit<SystemSettings, "updatedAt">>
): Promise<void> {
  await api.put("/api/settings", data);
}

// Effective service charge to apply to a new order given current settings.
export function effectiveServiceCharge(
  settings: SystemSettings | null
): number {
  if (!settings || !settings.serviceChargeEnabled) return 0;
  return Math.max(0, settings.serviceChargeAmount || 0);
}

"use client";

import * as React from "react";
import {
  getSettings,
  saveSettings,
  DEFAULT_SETTINGS,
} from "@/services/settingsService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { FullPageSpinner } from "@/components/ui/spinner";
import { firebaseErrorMessage } from "@/lib/utils";
import { Save } from "lucide-react";

export default function SystemSettingsPage() {
  const toast = useToast();
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    bkashNumber: "",
    nagadNumber: "",
    maintenanceMode: false,
    notificationsEnabled: true,
    serviceChargeEnabled: false,
    serviceChargeAmount: "0",
  });

  React.useEffect(() => {
    getSettings()
      .then((s) => {
        const v = s ?? { ...DEFAULT_SETTINGS };
        setForm({
          bkashNumber: v.bkashNumber,
          nagadNumber: v.nagadNumber,
          maintenanceMode: v.maintenanceMode,
          notificationsEnabled: v.notificationsEnabled,
          serviceChargeEnabled: v.serviceChargeEnabled,
          serviceChargeAmount: String(v.serviceChargeAmount ?? 0),
        });
      })
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    try {
      await saveSettings({
        bkashNumber: form.bkashNumber.trim(),
        nagadNumber: form.nagadNumber.trim(),
        maintenanceMode: form.maintenanceMode,
        notificationsEnabled: form.notificationsEnabled,
        serviceChargeEnabled: form.serviceChargeEnabled,
        serviceChargeAmount: Math.max(0, Number(form.serviceChargeAmount) || 0),
      });
      toast.success("Settings saved");
    } catch (err) {
      toast.error("Couldn't save", firebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <FullPageSpinner label="Loading settings…" />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">System settings</h1>
        <p className="text-muted-foreground">
          Global configuration for the BUP Cafeteria platform.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment numbers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="bkash">bKash number</Label>
            <Input
              id="bkash"
              value={form.bkashNumber}
              onChange={(e) =>
                setForm({ ...form, bkashNumber: e.target.value })
              }
              placeholder="01XXXXXXXXX"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nagad">Nagad number</Label>
            <Input
              id="nagad"
              value={form.nagadNumber}
              onChange={(e) =>
                setForm({ ...form, nagadNumber: e.target.value })
              }
              placeholder="01XXXXXXXXX"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            These are shown to customers on the payment submission screen.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Service charge</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Toggle
            label="Enable service charge"
            description="Add a flat service charge to every order."
            checked={form.serviceChargeEnabled}
            onChange={(v) => setForm({ ...form, serviceChargeEnabled: v })}
          />
          {form.serviceChargeEnabled && (
            <div className="space-y-2">
              <Label htmlFor="charge">Amount (৳)</Label>
              <Input
                id="charge"
                type="number"
                min="0"
                value={form.serviceChargeAmount}
                onChange={(e) =>
                  setForm({ ...form, serviceChargeAmount: e.target.value })
                }
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Toggle
            label="Notifications enabled"
            description="Send in-app notifications for order and payment events."
            checked={form.notificationsEnabled}
            onChange={(v) => setForm({ ...form, notificationsEnabled: v })}
          />
          <Toggle
            label="Maintenance mode"
            description="Display a maintenance notice. Use with care."
            checked={form.maintenanceMode}
            onChange={(v) => setForm({ ...form, maintenanceMode: v })}
          />
        </CardContent>
      </Card>

      <Button onClick={save} loading={saving} size="lg">
        <Save className="h-4 w-4" /> Save settings
      </Button>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-5 rounded border-input"
      />
    </label>
  );
}

"use client";

import * as React from "react";
import { useMyCafeteria } from "@/hooks/useMyCafeteria";
import { getCafeteriaStaff, setUserActive } from "@/services/userService";
import { createStaffAccount } from "@/services/staffService";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import {
  firebaseErrorMessage,
  isValidBdPhone,
  isValidEmail,
} from "@/lib/utils";
import type { AppUser } from "@/lib/types";
import { Plus, Users, ChefHat } from "lucide-react";

export default function ManagerStaffPage() {
  const { cafeteriaId } = useMyCafeteria();
  const toast = useToast();

  const [staff, setStaff] = React.useState<AppUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!cafeteriaId) return;
    setLoading(true);
    try {
      const all = await getCafeteriaStaff(cafeteriaId);
      setStaff(all.filter((u) => u.role === "kitchen"));
    } finally {
      setLoading(false);
    }
  }, [cafeteriaId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function createStaff() {
    setError(null);
    if (form.name.trim().length < 2) return setError("Enter the staff name.");
    if (!isValidEmail(form.email)) return setError("Enter a valid email.");
    if (!isValidBdPhone(form.phone)) return setError("Enter a valid phone number.");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters.");
    if (!cafeteriaId) return;

    setSaving(true);
    try {
      await createStaffAccount({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: "kitchen",
        cafeteriaId,
      });
      toast.success("Kitchen staff added");
      setDialogOpen(false);
      setForm({ name: "", email: "", phone: "", password: "" });
      await load();
    } catch (err) {
      setError(firebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(member: AppUser) {
    try {
      await setUserActive(member.uid, !member.isActive);
      await load();
    } catch (err) {
      toast.error("Couldn't update", firebaseErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kitchen staff</h1>
          <p className="text-muted-foreground">
            Staff who prepare and hand out orders for your cafeteria.
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" /> Add staff
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : staff.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No kitchen staff yet"
          description="Add staff accounts so they can process approved orders."
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Add staff
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {staff.map((member) => (
            <Card key={member.uid}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <ChefHat className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{member.name}</p>
                      {member.isActive ? (
                        <Badge variant="success">Active</Badge>
                      ) : (
                        <Badge variant="secondary">Disabled</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {member.email} · {member.phone}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleActive(member)}
                >
                  {member.isActive ? "Disable" : "Enable"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>Add kitchen staff</DialogTitle>
          <DialogDescription>
            Creates a kitchen-role account assigned to your cafeteria.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="s-name">Name</Label>
            <Input
              id="s-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="s-email">Email</Label>
            <Input
              id="s-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="s-phone">Phone</Label>
            <Input
              id="s-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="s-pass">Temporary password</Label>
            <Input
              id="s-pass"
              type="text"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Share this with the staff member"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={createStaff} loading={saving}>
            Create account
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

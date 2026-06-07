"use client";

import * as React from "react";
import { getCafeterias, assignManager } from "@/services/cafeteriaService";
import { getAllUsers, adminUpdateUser } from "@/services/userService";
import { createStaffAccount } from "@/services/staffService";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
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
import type { Cafeteria, AppUser } from "@/lib/types";
import { Store, UserCog, Plus } from "lucide-react";

export default function ManagerAssignmentPage() {
  const toast = useToast();
  const [cafeterias, setCafeterias] = React.useState<Cafeteria[]>([]);
  const [users, setUsers] = React.useState<AppUser[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [target, setTarget] = React.useState<Cafeteria | null>(null);
  const [mode, setMode] = React.useState<"existing" | "new">("existing");
  const [selectedUid, setSelectedUid] = React.useState("");
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [c, u] = await Promise.all([getCafeterias(), getAllUsers()]);
      setCafeterias(c);
      setUsers(u);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const userById = React.useMemo(() => {
    const m = new Map<string, AppUser>();
    users.forEach((u) => m.set(u.uid, u));
    return m;
  }, [users]);

  // Candidates to promote: anyone who isn't already a kitchen staffer.
  const candidates = users.filter(
    (u) => u.role === "customer" || u.role === "manager"
  );

  function openDialog(c: Cafeteria) {
    setTarget(c);
    setMode("existing");
    setSelectedUid("");
    setForm({ name: "", email: "", phone: "", password: "" });
    setError(null);
  }

  async function submit() {
    if (!target) return;
    setError(null);
    setSaving(true);
    try {
      let managerUid: string;
      if (mode === "existing") {
        if (!selectedUid) {
          setError("Select a user to assign.");
          setSaving(false);
          return;
        }
        managerUid = selectedUid;
        await adminUpdateUser(managerUid, {
          role: "manager",
          cafeteriaId: target.id,
        });
      } else {
        if (form.name.trim().length < 2) {
          setError("Enter the manager's name.");
          setSaving(false);
          return;
        }
        if (!isValidEmail(form.email)) {
          setError("Enter a valid email.");
          setSaving(false);
          return;
        }
        if (!isValidBdPhone(form.phone)) {
          setError("Enter a valid phone number.");
          setSaving(false);
          return;
        }
        if (form.password.length < 6) {
          setError("Password must be at least 6 characters.");
          setSaving(false);
          return;
        }
        managerUid = await createStaffAccount({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: "manager",
          cafeteriaId: target.id,
        });
      }

      await assignManager(target.id, managerUid);
      toast.success("Manager assigned");
      setTarget(null);
      await load();
    } catch (err) {
      setError(firebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manager assignment</h1>
        <p className="text-muted-foreground">
          Assign a manager to each cafeteria.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : cafeterias.length === 0 ? (
        <EmptyState
          icon={<Store className="h-6 w-6" />}
          title="No cafeterias"
          description="Create a cafeteria first, then assign a manager to it."
        />
      ) : (
        <div className="space-y-3">
          {cafeterias.map((c) => {
            const manager = c.managerId ? userById.get(c.managerId) : null;
            return (
              <Card key={c.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{c.name}</p>
                        <Badge variant="secondary">{c.code}</Badge>
                      </div>
                      {manager ? (
                        <p className="text-sm text-muted-foreground">
                          Manager: {manager.name} ({manager.email})
                        </p>
                      ) : (
                        <p className="text-sm text-amber-600">
                          No manager assigned
                        </p>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => openDialog(c)}>
                    <UserCog className="h-4 w-4" />
                    {manager ? "Change" : "Assign"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogHeader>
          <DialogTitle>Assign manager — {target?.name}</DialogTitle>
          <DialogDescription>
            Promote an existing user or create a new manager account.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === "existing" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => setMode("existing")}
            >
              Existing user
            </Button>
            <Button
              type="button"
              variant={mode === "new" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => setMode("new")}
            >
              <Plus className="h-4 w-4" /> New account
            </Button>
          </div>

          {mode === "existing" ? (
            <div className="space-y-2">
              <Label htmlFor="m-user">Select user</Label>
              <Select
                id="m-user"
                value={selectedUid}
                onChange={(e) => setSelectedUid(e.target.value)}
              >
                <option value="">Choose a user…</option>
                {candidates.map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {u.name} — {u.email} ({u.role})
                  </option>
                ))}
              </Select>
              <p className="text-xs text-muted-foreground">
                The selected user&apos;s role becomes manager for this cafeteria.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="nm-name">Name</Label>
                <Input
                  id="nm-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nm-email">Email</Label>
                <Input
                  id="nm-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nm-phone">Phone</Label>
                <Input
                  id="nm-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nm-pass">Temporary password</Label>
                <Input
                  id="nm-pass"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setTarget(null)}>
            Cancel
          </Button>
          <Button onClick={submit} loading={saving}>
            Assign manager
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

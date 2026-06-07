"use client";

import * as React from "react";
import {
  getAllUsers,
  adminUpdateUser,
  setUserActive,
} from "@/services/userService";
import { getCafeterias } from "@/services/cafeteriaService";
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
import { firebaseErrorMessage } from "@/lib/utils";
import type { Cafeteria, AppUser, UserRole } from "@/lib/types";
import { Users, Search } from "lucide-react";

const ROLE_VARIANT: Record<UserRole, "default" | "secondary" | "success" | "warning"> = {
  customer: "secondary",
  manager: "default",
  kitchen: "warning",
  superAdmin: "success",
};

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = React.useState<AppUser[]>([]);
  const [cafeterias, setCafeterias] = React.useState<Cafeteria[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<string>("all");

  const [editing, setEditing] = React.useState<AppUser | null>(null);
  const [role, setRole] = React.useState<UserRole>("customer");
  const [cafeteriaId, setCafeteriaId] = React.useState<string>("");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [u, c] = await Promise.all([getAllUsers(), getCafeterias()]);
      setUsers(u);
      setCafeterias(c);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const cafeteriaName = (id: string | null) =>
    id ? cafeterias.find((c) => c.id === id)?.name ?? "—" : "—";

  const filtered = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!term) return true;
      return (
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.phone.includes(term)
      );
    });
  }, [users, search, roleFilter]);

  function openEdit(u: AppUser) {
    setEditing(u);
    setRole(u.role);
    setCafeteriaId(u.cafeteriaId ?? "");
    setError(null);
  }

  async function save() {
    if (!editing) return;
    setError(null);
    // Staff roles require a cafeteria.
    if ((role === "manager" || role === "kitchen") && !cafeteriaId) {
      setError("Managers and kitchen staff must be assigned to a cafeteria.");
      return;
    }
    setSaving(true);
    try {
      await adminUpdateUser(editing.uid, {
        role,
        cafeteriaId:
          role === "customer" || role === "superAdmin" ? null : cafeteriaId,
      });
      toast.success("User updated");
      setEditing(null);
      await load();
    } catch (err) {
      setError(firebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(u: AppUser) {
    try {
      await setUserActive(u.uid, !u.isActive);
      await load();
    } catch (err) {
      toast.error("Couldn't update", firebaseErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-muted-foreground">
          Manage roles, cafeteria assignments and account status.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, email or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="sm:w-48"
        >
          <option value="all">All roles</option>
          <option value="customer">Customers</option>
          <option value="manager">Managers</option>
          <option value="kitchen">Kitchen</option>
          <option value="superAdmin">Super admins</option>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No users found"
          description="Try a different search or filter."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => (
            <Card key={u.uid}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{u.name}</p>
                    <Badge variant={ROLE_VARIANT[u.role]}>{u.role}</Badge>
                    {!u.isActive && (
                      <Badge variant="destructive">Disabled</Badge>
                    )}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {u.email} · {u.phone}
                    {(u.role === "manager" || u.role === "kitchen") &&
                      ` · ${cafeteriaName(u.cafeteriaId)}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(u)}>
                    Edit role
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleActive(u)}
                  >
                    {u.isActive ? "Disable" : "Enable"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogHeader>
          <DialogTitle>Edit user — {editing?.name}</DialogTitle>
          <DialogDescription>
            Change the role and cafeteria assignment.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="u-role">Role</Label>
            <Select
              id="u-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="customer">Customer</option>
              <option value="manager">Manager</option>
              <option value="kitchen">Kitchen</option>
              <option value="superAdmin">Super admin</option>
            </Select>
          </div>
          {(role === "manager" || role === "kitchen") && (
            <div className="space-y-2">
              <Label htmlFor="u-cafe">Cafeteria</Label>
              <Select
                id="u-cafe"
                value={cafeteriaId}
                onChange={(e) => setCafeteriaId(e.target.value)}
              >
                <option value="">Choose a cafeteria…</option>
                {cafeterias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setEditing(null)}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            Save changes
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

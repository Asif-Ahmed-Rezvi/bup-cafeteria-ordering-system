"use client";

import * as React from "react";
import {
  getCafeterias,
  createCafeteria,
  updateCafeteria,
  setCafeteriaActive,
} from "@/services/cafeteriaService";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import type { Cafeteria } from "@/lib/types";
import { Plus, Pencil, Store, MapPin } from "lucide-react";

interface FormState {
  name: string;
  code: string;
  description: string;
  location: string;
  active: boolean;
}

const EMPTY: FormState = {
  name: "",
  code: "",
  description: "",
  location: "",
  active: true,
};

export default function AdminCafeteriasPage() {
  const toast = useToast();
  const [cafeterias, setCafeterias] = React.useState<Cafeteria[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Cafeteria | null>(null);
  const [form, setForm] = React.useState<FormState>(EMPTY);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      setCafeterias(await getCafeterias());
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError(null);
    setDialogOpen(true);
  }

  function openEdit(c: Cafeteria) {
    setEditing(c);
    setForm({
      name: c.name,
      code: c.code,
      description: c.description,
      location: c.location,
      active: c.active,
    });
    setError(null);
    setDialogOpen(true);
  }

  async function save() {
    setError(null);
    if (!form.name.trim()) return setError("Name is required.");
    if (!/^[A-Za-z]{2,5}$/.test(form.code.trim()))
      return setError("Code must be 2–5 letters (used for pickup tokens).");

    setSaving(true);
    try {
      if (editing) {
        await updateCafeteria(editing.id, {
          name: form.name,
          code: form.code,
          description: form.description,
          location: form.location,
          active: form.active,
        });
        toast.success("Cafeteria updated");
      } else {
        await createCafeteria({
          name: form.name,
          code: form.code,
          description: form.description,
          location: form.location,
          active: form.active,
        });
        toast.success("Cafeteria created");
      }
      setDialogOpen(false);
      await load();
    } catch (err) {
      setError(firebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(c: Cafeteria) {
    try {
      await setCafeteriaActive(c.id, !c.active);
      await load();
      toast.info(c.active ? "Cafeteria deactivated" : "Cafeteria activated");
    } catch (err) {
      toast.error("Couldn't update", firebaseErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cafeterias</h1>
          <p className="text-muted-foreground">
            Create and manage cafeterias across the platform.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New cafeteria
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      ) : cafeterias.length === 0 ? (
        <EmptyState
          icon={<Store className="h-6 w-6" />}
          title="No cafeterias yet"
          description="Create your first cafeteria to start onboarding managers."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New cafeteria
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {cafeterias.map((c) => (
            <Card key={c.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{c.name}</h3>
                      <Badge variant="secondary">{c.code}</Badge>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      {c.location || "No location set"}
                    </p>
                  </div>
                  {c.active ? (
                    <Badge variant="success">Active</Badge>
                  ) : (
                    <Badge variant="destructive">Inactive</Badge>
                  )}
                </div>
                {c.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {c.description}
                  </p>
                )}
                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => toggleActive(c)}
                  >
                    {c.active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEdit(c)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>
            {editing ? "Edit cafeteria" : "New cafeteria"}
          </DialogTitle>
          <DialogDescription>
            The code is used as the pickup-token prefix (e.g. MC-529184).
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="ca-name">Name</Label>
              <Input
                id="ca-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Main Cafeteria"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ca-code">Code</Label>
              <Input
                id="ca-code"
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                placeholder="MC"
                maxLength={5}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ca-loc">Location</Label>
            <Input
              id="ca-loc"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Ground floor, Admin Building"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ca-desc">Description</Label>
            <Textarea
              id="ca-desc"
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="h-4 w-4 rounded border-input"
            />
            Active (accepting orders)
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {editing ? "Save" : "Create"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

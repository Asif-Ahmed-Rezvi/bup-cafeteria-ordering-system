"use client";

import * as React from "react";
import { useMyCafeteria } from "@/hooks/useMyCafeteria";
import { useMenuItems } from "@/hooks/useMenuItems";
import {
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  setMenuItemAvailable,
} from "@/services/menuService";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { formatCurrency, firebaseErrorMessage } from "@/lib/utils";
import type { MenuItem } from "@/lib/types";
import { Plus, Pencil, Trash2, UtensilsCrossed, Clock } from "lucide-react";

interface FormState {
  name: string;
  description: string;
  categoryId: string;
  price: string;
  preparationTime: string;
  available: boolean;
  imageUrl: string;
}

const EMPTY: FormState = {
  name: "",
  description: "",
  categoryId: "",
  price: "",
  preparationTime: "10",
  available: true,
  imageUrl: "",
};

export default function ManagerMenuPage() {
  const { cafeteriaId } = useMyCafeteria();
  const { items, categories, loading, reload } = useMenuItems(cafeteriaId);
  const toast = useToast();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<MenuItem | null>(null);
  const [form, setForm] = React.useState<FormState>(EMPTY);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<MenuItem | null>(null);

  const categoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? "Uncategorised";

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY, categoryId: categories[0]?.id ?? "" });
    setError(null);
    setDialogOpen(true);
  }

  function openEdit(item: MenuItem) {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description,
      categoryId: item.categoryId,
      price: String(item.price),
      preparationTime: String(item.preparationTime),
      available: item.available,
      imageUrl: item.imageUrl ?? "",
    });
    setError(null);
    setDialogOpen(true);
  }

  async function save() {
    setError(null);
    const price = Number(form.price);
    if (!form.name.trim()) return setError("Item name is required.");
    if (!form.categoryId) return setError("Please select a category.");
    if (!Number.isFinite(price) || price <= 0)
      return setError("Price must be a positive number.");
    const prep = Number(form.preparationTime) || 0;
    if (!cafeteriaId) return;

    setSaving(true);
    try {
      if (editing) {
        await updateMenuItem(editing.id, {
          name: form.name,
          description: form.description,
          categoryId: form.categoryId,
          price,
          preparationTime: prep,
          available: form.available,
          imageUrl: form.imageUrl.trim() || null,
        });
        toast.success("Item updated");
      } else {
        await createMenuItem({
          cafeteriaId,
          categoryId: form.categoryId,
          name: form.name,
          description: form.description,
          price,
          preparationTime: prep,
          available: form.available,
          imageUrl: form.imageUrl.trim() || null,
        });
        toast.success("Item added");
      }
      setDialogOpen(false);
      await reload();
    } catch (err) {
      setError(firebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailable(item: MenuItem) {
    try {
      await setMenuItemAvailable(item.id, !item.available);
      await reload();
    } catch (err) {
      toast.error("Couldn't update", firebaseErrorMessage(err));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMenuItem(deleteTarget.id);
      toast.info("Item deleted");
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      toast.error("Couldn't delete", firebaseErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Menu</h1>
          <p className="text-muted-foreground">
            Manage the items your cafeteria offers.
          </p>
        </div>
        <Button onClick={openCreate} disabled={categories.length === 0}>
          <Plus className="h-4 w-4" /> Add item
        </Button>
      </div>

      {categories.length === 0 && !loading && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Create at least one category before adding menu items.
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title="No menu items yet"
          description="Add your first item to start taking orders."
          action={
            categories.length > 0 ? (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> Add item
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <Badge variant="secondary" className="mt-1">
                      {categoryName(item.categoryId)}
                    </Badge>
                  </div>
                  <span className="font-semibold text-primary">
                    {formatCurrency(item.price)}
                  </span>
                </div>
                {item.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {item.preparationTime} min
                  </span>
                  {item.available ? (
                    <Badge variant="success">Available</Badge>
                  ) : (
                    <Badge variant="destructive">Unavailable</Badge>
                  )}
                </div>
                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => toggleAvailable(item)}
                  >
                    {item.available ? "Mark unavailable" : "Mark available"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEdit(item)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create / edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit item" : "Add menu item"}</DialogTitle>
          <DialogDescription>
            Items belong to your cafeteria and a category.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="m-name">Name</Label>
            <Input
              id="m-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="m-desc">Description</Label>
            <Textarea
              id="m-desc"
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="m-cat">Category</Label>
              <Select
                id="m-cat"
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
              >
                <option value="" disabled>
                  Select…
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-price">Price (৳)</Label>
              <Input
                id="m-price"
                type="number"
                min="1"
                step="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="m-prep">Prep time (min)</Label>
              <Input
                id="m-prep"
                type="number"
                min="0"
                value={form.preparationTime}
                onChange={(e) =>
                  setForm({ ...form, preparationTime: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-img">Image URL (optional)</Label>
              <Input
                id="m-img"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://…"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) =>
                setForm({ ...form, available: e.target.checked })
              }
              className="h-4 w-4 rounded border-input"
            />
            Available for ordering
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving}>
            {editing ? "Save changes" : "Add item"}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogHeader>
          <DialogTitle>Delete item?</DialogTitle>
          <DialogDescription>
            &ldquo;{deleteTarget?.name}&rdquo; will be permanently removed from
            your menu.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={confirmDelete}>
            Delete
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

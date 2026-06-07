"use client";

import * as React from "react";
import { useMyCafeteria } from "@/hooks/useMyCafeteria";
import {
  getCategoriesByCafeteria,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/services/categoryService";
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
import type { Category } from "@/lib/types";
import { Plus, Pencil, Trash2, Tags } from "lucide-react";

export default function ManagerCategoriesPage() {
  const { cafeteriaId } = useMyCafeteria();
  const toast = useToast();

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Category | null>(null);
  const [form, setForm] = React.useState({
    name: "",
    description: "",
    sortOrder: "0",
    active: true,
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Category | null>(null);

  const load = React.useCallback(async () => {
    if (!cafeteriaId) return;
    setLoading(true);
    try {
      setCategories(await getCategoriesByCafeteria(cafeteriaId));
    } finally {
      setLoading(false);
    }
  }, [cafeteriaId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      sortOrder: String(categories.length),
      active: true,
    });
    setError(null);
    setDialogOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      sortOrder: String(cat.sortOrder),
      active: cat.active,
    });
    setError(null);
    setDialogOpen(true);
  }

  async function save() {
    setError(null);
    if (!form.name.trim()) return setError("Category name is required.");
    if (!cafeteriaId) return;
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, {
          name: form.name,
          description: form.description,
          sortOrder: Number(form.sortOrder) || 0,
          active: form.active,
        });
        toast.success("Category updated");
      } else {
        await createCategory({
          cafeteriaId,
          name: form.name,
          description: form.description,
          sortOrder: Number(form.sortOrder) || 0,
          active: form.active,
        });
        toast.success("Category created");
      }
      setDialogOpen(false);
      await load();
    } catch (err) {
      setError(firebaseErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id);
      toast.info("Category deleted");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error("Couldn't delete", firebaseErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-muted-foreground">
            Organise your menu into sections.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add category
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<Tags className="h-6 w-6" />}
          title="No categories yet"
          description="Create categories like 'Burgers', 'Drinks' or 'Snacks'."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add category
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => (
            <Card key={cat.id}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-sm font-medium text-muted-foreground">
                    {cat.sortOrder}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{cat.name}</p>
                      {!cat.active && (
                        <Badge variant="secondary">Hidden</Badge>
                      )}
                    </div>
                    {cat.description && (
                      <p className="text-sm text-muted-foreground">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEdit(cat)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => setDeleteTarget(cat)}
                  >
                    <Trash2 className="h-4 w-4" />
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
            {editing ? "Edit category" : "Add category"}
          </DialogTitle>
          <DialogDescription>
            Categories group your menu items.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="c-name">Name</Label>
            <Input
              id="c-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-desc">Description (optional)</Label>
            <Textarea
              id="c-desc"
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-order">Sort order</Label>
            <Input
              id="c-order"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="h-4 w-4 rounded border-input"
            />
            Visible to customers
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

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogHeader>
          <DialogTitle>Delete category?</DialogTitle>
          <DialogDescription>
            &ldquo;{deleteTarget?.name}&rdquo; will be removed. Menu items in
            this category will remain but show as uncategorised.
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

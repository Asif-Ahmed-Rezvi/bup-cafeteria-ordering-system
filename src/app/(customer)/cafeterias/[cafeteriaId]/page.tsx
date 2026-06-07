"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { getCafeteria } from "@/services/cafeteriaService";
import { useMenuItems } from "@/hooks/useMenuItems";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { FullPageSpinner } from "@/components/ui/spinner";
import { formatCurrency, firebaseErrorMessage } from "@/lib/utils";
import type { Cafeteria, MenuItem } from "@/lib/types";
import { Search, Plus, Clock, UtensilsCrossed, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CafeteriaMenuPage() {
  const params = useParams<{ cafeteriaId: string }>();
  const cafeteriaId = params.cafeteriaId;
  const router = useRouter();
  const toast = useToast();
  const { addItem, forceAddItem } = useCart();

  const [cafeteria, setCafeteria] = React.useState<Cafeteria | null>(null);
  const [loadingCafe, setLoadingCafe] = React.useState(true);
  const { items, categories, loading: loadingMenu } = useMenuItems(cafeteriaId);

  const [search, setSearch] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<string>("all");
  const [pending, setPending] = React.useState<MenuItem | null>(null);
  const [adding, setAdding] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    setLoadingCafe(true);
    getCafeteria(cafeteriaId)
      .then((c) => {
        if (!cancelled) setCafeteria(c);
      })
      .finally(() => {
        if (!cancelled) setLoadingCafe(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cafeteriaId]);

  const visibleCategories = React.useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  );

  const filtered = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((it) => {
      if (activeCategory !== "all" && it.categoryId !== activeCategory)
        return false;
      if (!term) return true;
      return (
        it.name.toLowerCase().includes(term) ||
        it.description.toLowerCase().includes(term)
      );
    });
  }, [items, search, activeCategory]);

  async function handleAdd(item: MenuItem) {
    setAdding(item.id);
    try {
      const result = await addItem(item);
      if (result === "needs-confirm") {
        setPending(item);
      } else {
        toast.success(`Added ${item.name} to cart`);
      }
    } catch (err) {
      toast.error("Couldn't add item", firebaseErrorMessage(err));
    } finally {
      setAdding(null);
    }
  }

  async function confirmReplace() {
    if (!pending) return;
    try {
      await forceAddItem(pending);
      toast.success(`Cart cleared and ${pending.name} added`);
    } catch (err) {
      toast.error("Couldn't add item", firebaseErrorMessage(err));
    } finally {
      setPending(null);
    }
  }

  if (loadingCafe) return <FullPageSpinner label="Loading cafeteria…" />;

  if (!cafeteria) {
    return (
      <EmptyState
        icon={<UtensilsCrossed className="h-6 w-6" />}
        title="Cafeteria not found"
        description="This cafeteria may have been removed."
        action={
          <Button asChild>
            <Link href="/cafeterias">Back to cafeterias</Link>
          </Button>
        }
      />
    );
  }

  if (!cafeteria.active) {
    return (
      <EmptyState
        icon={<UtensilsCrossed className="h-6 w-6" />}
        title={`${cafeteria.name} is currently closed`}
        description="This cafeteria is not accepting orders right now."
        action={
          <Button asChild>
            <Link href="/cafeterias">Back to cafeterias</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/cafeterias")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{cafeteria.name}</h1>
            <Badge variant="secondary">{cafeteria.code}</Badge>
          </div>
          {cafeteria.description && (
            <p className="text-muted-foreground">{cafeteria.description}</p>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search the menu…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Category filter */}
      {visibleCategories.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <CategoryChip
            label="All"
            active={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
          />
          {visibleCategories.map((c) => (
            <CategoryChip
              key={c.id}
              label={c.name}
              active={activeCategory === c.id}
              onClick={() => setActiveCategory(c.id)}
            />
          ))}
        </div>
      )}

      {/* Items */}
      {loadingMenu ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title="No items found"
          description={
            search
              ? "Try a different search term or category."
              : "This cafeteria hasn't added menu items yet."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex gap-4 p-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{item.name}</h3>
                  </div>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-3 text-sm">
                    <span className="font-semibold text-primary">
                      {formatCurrency(item.price)}
                    </span>
                    {item.preparationTime > 0 && (
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {item.preparationTime} min
                      </span>
                    )}
                  </div>
                  <div className="mt-3">
                    {item.available ? (
                      <Button
                        size="sm"
                        loading={adding === item.id}
                        onClick={() => handleAdd(item)}
                      >
                        <Plus className="h-4 w-4" /> Add
                      </Button>
                    ) : (
                      <Badge variant="destructive">Unavailable</Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Cross-cafeteria confirmation */}
      <Dialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <DialogHeader>
          <DialogTitle>Start a new cart?</DialogTitle>
          <DialogDescription>
            Your cart contains items from another cafeteria. A single order can
            only contain items from one cafeteria. Adding{" "}
            <strong>{pending?.name}</strong> will clear your current cart.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setPending(null)}>
            Keep current cart
          </Button>
          <Button variant="destructive" onClick={confirmReplace}>
            Clear & add
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={
        "whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors " +
        (active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-background hover:bg-muted")
      }
    >
      {label}
    </button>
  );
}

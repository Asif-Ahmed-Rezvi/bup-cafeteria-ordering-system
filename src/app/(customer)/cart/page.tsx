"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { getCafeteria } from "@/services/cafeteriaService";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";
import type { Cafeteria } from "@/lib/types";
import { Minus, Plus, Trash2, ShoppingCart, Store } from "lucide-react";

export default function CartPage() {
  const { cart, loading, itemCount, subtotal, setQuantity, removeItem, clear } =
    useCart();
  const router = useRouter();
  const toast = useToast();
  const [cafeteria, setCafeteria] = React.useState<Cafeteria | null>(null);
  const [confirmClear, setConfirmClear] = React.useState(false);

  React.useEffect(() => {
    if (cart?.cafeteriaId) {
      getCafeteria(cart.cafeteriaId).then(setCafeteria);
    } else {
      setCafeteria(null);
    }
  }, [cart?.cafeteriaId]);

  if (loading) {
    return <div className="py-10 text-center text-muted-foreground">Loading cart…</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="h-6 w-6" />}
        title="Your cart is empty"
        description="Browse a cafeteria and add some delicious items to get started."
        action={
          <Button asChild>
            <Link href="/cafeterias">Browse cafeterias</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your cart</h1>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive"
          onClick={() => setConfirmClear(true)}
        >
          <Trash2 className="h-4 w-4" /> Clear
        </Button>
      </div>

      {cafeteria && (
        <div className="flex items-center gap-2 rounded-lg border bg-accent/40 p-3 text-sm">
          <Store className="h-4 w-4 text-primary" />
          <span>
            Ordering from <strong>{cafeteria.name}</strong> ({cafeteria.code})
          </span>
        </div>
      )}

      <div className="space-y-3">
        {cart.items.map((item) => (
          <Card key={item.menuItemId}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex-1">
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(item.price)} each
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    setQuantity(item.menuItemId, item.quantity - 1)
                  }
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-6 text-center font-medium">
                  {item.quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    setQuantity(item.menuItemId, item.quantity + 1)
                  }
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="w-20 text-right font-semibold">
                {formatCurrency(item.totalPrice)}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground"
                onClick={() => removeItem(item.menuItemId)}
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-3 p-5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Items ({itemCount})
            </span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between border-t pt-3 text-lg font-semibold">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={() => router.push("/checkout")}
          >
            Proceed to checkout
          </Button>
        </CardContent>
      </Card>

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogHeader>
          <DialogTitle>Clear your cart?</DialogTitle>
          <DialogDescription>
            This will remove all items from your cart. This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setConfirmClear(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={async () => {
              await clear();
              setConfirmClear(false);
              toast.info("Cart cleared");
            }}
          >
            Clear cart
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

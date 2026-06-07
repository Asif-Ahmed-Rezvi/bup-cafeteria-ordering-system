"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { getCafeteria } from "@/services/cafeteriaService";
import {
  getSettings,
  effectiveServiceCharge,
} from "@/services/settingsService";
import { createOrder } from "@/services/orderService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import {
  formatCurrency,
  firebaseErrorMessage,
  isValidBdPhone,
} from "@/lib/utils";
import type { Cafeteria, SystemSettings } from "@/lib/types";
import { ShoppingCart, AlertCircle } from "lucide-react";

export default function CheckoutPage() {
  const { cart, subtotal, clear } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [cafeteria, setCafeteria] = React.useState<Cafeteria | null>(null);
  const [settings, setSettings] = React.useState<SystemSettings | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [phone, setPhone] = React.useState(user?.phone ?? "");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPhone((p) => p || user?.phone || "");
  }, [user?.phone]);

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [cafe, sett] = await Promise.all([
          cart?.cafeteriaId ? getCafeteria(cart.cafeteriaId) : Promise.resolve(null),
          getSettings(),
        ]);
        if (!cancelled) {
          setCafeteria(cafe);
          setSettings(sett);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [cart?.cafeteriaId]);

  const serviceCharge = effectiveServiceCharge(settings);
  const total = subtotal + serviceCharge;

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="h-6 w-6" />}
        title="Nothing to check out"
        description="Your cart is empty."
        action={
          <Button asChild>
            <Link href="/cafeterias">Browse cafeterias</Link>
          </Button>
        }
      />
    );
  }

  async function placeOrder() {
    setError(null);
    if (!user || !cart) return;
    if (!isValidBdPhone(phone)) {
      setError("Please enter a valid contact phone number.");
      return;
    }
    // Re-check the cafeteria is still open before creating an order.
    if (cart.cafeteriaId) {
      const fresh = await getCafeteria(cart.cafeteriaId);
      if (!fresh || !fresh.active) {
        setError("This cafeteria is no longer accepting orders.");
        return;
      }
    }
    setSubmitting(true);
    try {
      const orderId = await createOrder({
        cart,
        userId: user.uid,
        customerName: user.name,
        customerPhone: phone.trim(),
        serviceCharge,
      });
      await clear();
      toast.success("Order placed!", "Now submit your payment details.");
      router.replace(`/orders/${orderId}`);
    } catch (err) {
      setError(firebaseErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Checkout</h1>

      {cafeteria && (
        <p className="text-muted-foreground">
          Ordering from <strong>{cafeteria.name}</strong> ({cafeteria.code})
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Order summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {cart.items.map((item) => (
            <div
              key={item.menuItemId}
              className="flex justify-between text-sm"
            >
              <span>
                {item.name}{" "}
                <span className="text-muted-foreground">× {item.quantity}</span>
              </span>
              <span>{formatCurrency(item.totalPrice)}</span>
            </div>
          ))}
          <div className="space-y-2 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {serviceCharge > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service charge</span>
                <span>{formatCurrency(serviceCharge)}</span>
              </div>
            )}
            <div className="flex justify-between border-t pt-2 text-lg font-semibold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={user?.name ?? ""} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
        After placing your order you&apos;ll pay manually via bKash/Nagad and
        submit your transaction ID. A pickup token is generated once the manager
        approves your payment.
      </div>

      <Button
        size="lg"
        className="w-full"
        loading={submitting}
        onClick={placeOrder}
        disabled={loading}
      >
        Place order — {formatCurrency(total)}
      </Button>
    </div>
  );
}

"use client";

import * as React from "react";
import { useAuth } from "@/context/AuthContext";
import {
  subscribeToCart,
  addToCart as svcAddToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart as svcClearCart,
  CrossCafeteriaError,
} from "@/services/cartService";
import type { Cart, MenuItem } from "@/lib/types";

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  itemCount: number;
  subtotal: number;
  // Returns "added" | "needs-confirm" when a different cafeteria is detected.
  addItem: (item: MenuItem, quantity?: number) => Promise<"added" | "needs-confirm">;
  forceAddItem: (item: MenuItem, quantity?: number) => Promise<void>;
  setQuantity: (menuItemId: string, quantity: number) => Promise<void>;
  removeItem: (menuItemId: string) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = React.useState<Cart | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) {
      setCart(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeToCart(user.uid, (c) => {
      setCart(c);
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const addItem = React.useCallback(
    async (item: MenuItem, quantity = 1): Promise<"added" | "needs-confirm"> => {
      if (!user) throw new Error("Please sign in to add items to your cart.");
      try {
        await svcAddToCart(user.uid, item, quantity, false);
        return "added";
      } catch (err) {
        if (err instanceof CrossCafeteriaError) return "needs-confirm";
        throw err;
      }
    },
    [user]
  );

  const forceAddItem = React.useCallback(
    async (item: MenuItem, quantity = 1) => {
      if (!user) throw new Error("Please sign in to add items to your cart.");
      await svcAddToCart(user.uid, item, quantity, true);
    },
    [user]
  );

  const setQuantity = React.useCallback(
    async (menuItemId: string, quantity: number) => {
      if (!user) return;
      await updateCartItemQuantity(user.uid, menuItemId, quantity);
    },
    [user]
  );

  const removeItem = React.useCallback(
    async (menuItemId: string) => {
      if (!user) return;
      await removeCartItem(user.uid, menuItemId);
    },
    [user]
  );

  const clear = React.useCallback(async () => {
    if (!user) return;
    await svcClearCart(user.uid);
  }, [user]);

  const itemCount = React.useMemo(
    () => (cart?.items ?? []).reduce((n, i) => n + i.quantity, 0),
    [cart]
  );

  const value = React.useMemo<CartContextValue>(
    () => ({
      cart,
      loading,
      itemCount,
      subtotal: cart?.subtotal ?? 0,
      addItem,
      forceAddItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [cart, loading, itemCount, addItem, forceAddItem, setQuantity, removeItem, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

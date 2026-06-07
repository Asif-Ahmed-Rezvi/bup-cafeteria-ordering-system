import { api, ApiError } from "@/lib/api/client";
import { poll } from "@/lib/polling";
import type { Cart, MenuItem } from "@/lib/types";

// Raised when adding an item from a different cafeteria than the current cart.
// The UI catches this to offer a "switch cafeteria" confirmation.
export class CrossCafeteriaError extends Error {
  constructor() {
    super("This item belongs to a different cafeteria.");
    this.name = "CrossCafeteriaError";
  }
}

// userId params are kept for signature compatibility; the server derives the
// current user from the session cookie.
export async function getCart(_userId?: string): Promise<Cart | null> {
  const { cart } = await api.get<{ cart: Cart | null }>("/api/cart");
  return cart;
}

// Live cart subscription via polling.
export function subscribeToCart(
  _userId: string,
  cb: (cart: Cart | null) => void
): () => void {
  return poll(() => getCart(), cb);
}

export async function addToCart(
  _userId: string,
  item: MenuItem,
  quantity = 1,
  force = false
): Promise<Cart> {
  try {
    const { cart } = await api.post<{ cart: Cart }>("/api/cart/items", {
      item,
      quantity,
      force,
    });
    return cart;
  } catch (err) {
    if (err instanceof ApiError && err.code === "CROSS_CAFETERIA") {
      throw new CrossCafeteriaError();
    }
    throw err;
  }
}

export async function updateCartItemQuantity(
  _userId: string,
  menuItemId: string,
  quantity: number
): Promise<void> {
  await api.patch(`/api/cart/items/${encodeURIComponent(menuItemId)}`, {
    quantity,
  });
}

export async function removeCartItem(
  _userId: string,
  menuItemId: string
): Promise<void> {
  await api.del(`/api/cart/items/${encodeURIComponent(menuItemId)}`);
}

export async function clearCart(_userId?: string): Promise<void> {
  await api.del("/api/cart");
}

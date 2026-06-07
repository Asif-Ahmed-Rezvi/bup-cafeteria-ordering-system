import { onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { docRef, getOne } from "@/services/firestore";
import type { Cart, CartItem, MenuItem } from "@/lib/types";

// Recalculate per-item and cart subtotals safely from item state.
function recalculate(items: CartItem[]): { items: CartItem[]; subtotal: number } {
  const normalized = items.map((it) => ({
    ...it,
    quantity: Math.max(1, Math.floor(it.quantity)),
    totalPrice: Math.max(1, Math.floor(it.quantity)) * it.price,
  }));
  const subtotal = normalized.reduce((sum, it) => sum + it.totalPrice, 0);
  return { items: normalized, subtotal };
}

export async function getCart(userId: string): Promise<Cart | null> {
  const cart = await getOne<Cart & { id: string }>("carts", userId);
  return cart;
}

// Live cart subscription for the current user.
export function subscribeToCart(
  userId: string,
  cb: (cart: Cart | null) => void
): () => void {
  return onSnapshot(
    docRef("carts", userId),
    (snap) => {
      if (!snap.exists()) {
        cb(null);
        return;
      }
      cb({ ...(snap.data() as object) } as Cart);
    },
    () => cb(null)
  );
}

async function writeCart(
  userId: string,
  cafeteriaId: string | null,
  items: CartItem[]
): Promise<void> {
  const { items: recalced, subtotal } = recalculate(items);
  await setDoc(docRef("carts", userId), {
    userId,
    cafeteriaId: recalced.length ? cafeteriaId : null,
    items: recalced,
    subtotal,
    updatedAt: serverTimestamp(),
  });
}

export class CrossCafeteriaError extends Error {
  constructor() {
    super("This item belongs to a different cafeteria.");
    this.name = "CrossCafeteriaError";
  }
}

// Add an item, enforcing one-cafeteria-per-cart.
// Pass `force: true` to clear an existing cart from another cafeteria first.
export async function addToCart(
  userId: string,
  item: MenuItem,
  quantity = 1,
  force = false
): Promise<Cart> {
  if (!item.available) throw new Error("This item is currently unavailable.");
  const existing = await getCart(userId);

  let items: CartItem[] = existing?.items ? [...existing.items] : [];
  const existingCafeteria = existing?.cafeteriaId ?? null;

  if (
    items.length &&
    existingCafeteria &&
    existingCafeteria !== item.cafeteriaId
  ) {
    if (!force) throw new CrossCafeteriaError();
    items = []; // Clearing the previous cafeteria's cart after confirmation.
  }

  const idx = items.findIndex((i) => i.menuItemId === item.id);
  if (idx >= 0) {
    items[idx] = {
      ...items[idx],
      quantity: items[idx].quantity + quantity,
      totalPrice: (items[idx].quantity + quantity) * items[idx].price,
    };
  } else {
    items.push({
      menuItemId: item.id,
      cafeteriaId: item.cafeteriaId,
      categoryId: item.categoryId,
      name: item.name,
      price: item.price,
      quantity,
      totalPrice: quantity * item.price,
    });
  }

  await writeCart(userId, item.cafeteriaId, items);
  return (await getCart(userId))!;
}

export async function updateCartItemQuantity(
  userId: string,
  menuItemId: string,
  quantity: number
): Promise<void> {
  const cart = await getCart(userId);
  if (!cart) return;
  let items = cart.items;
  if (quantity <= 0) {
    items = items.filter((i) => i.menuItemId !== menuItemId);
  } else {
    items = items.map((i) =>
      i.menuItemId === menuItemId
        ? { ...i, quantity, totalPrice: quantity * i.price }
        : i
    );
  }
  await writeCart(userId, cart.cafeteriaId, items);
}

export async function removeCartItem(
  userId: string,
  menuItemId: string
): Promise<void> {
  const cart = await getCart(userId);
  if (!cart) return;
  const items = cart.items.filter((i) => i.menuItemId !== menuItemId);
  await writeCart(userId, cart.cafeteriaId, items);
}

export async function clearCart(userId: string): Promise<void> {
  await setDoc(docRef("carts", userId), {
    userId,
    cafeteriaId: null,
    items: [],
    subtotal: 0,
    updatedAt: serverTimestamp(),
  });
}

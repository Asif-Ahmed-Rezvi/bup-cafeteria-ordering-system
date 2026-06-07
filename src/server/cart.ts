import { collection } from "@/lib/mongodb/collections";
import type { Cart, CartItem, MenuItem } from "@/lib/types";

// Carts are stored one-per-user, keyed by the user's uid as the document _id.
interface CartDoc {
  _id: string;
  userId: string;
  cafeteriaId: string | null;
  items: CartItem[];
  subtotal: number;
  updatedAt: Date;
}

function toCart(doc: CartDoc | null): Cart | null {
  if (!doc) return null;
  const { _id: _omit, ...rest } = doc;
  return rest as unknown as Cart;
}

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
  const carts = await collection<CartDoc>("carts");
  return toCart((await carts.findOne({ _id: userId })) as CartDoc | null);
}

async function writeCart(
  userId: string,
  cafeteriaId: string | null,
  items: CartItem[]
): Promise<Cart> {
  const { items: recalced, subtotal } = recalculate(items);
  const carts = await collection<CartDoc>("carts");
  const next = {
    userId,
    cafeteriaId: recalced.length ? cafeteriaId : null,
    items: recalced,
    subtotal,
    updatedAt: new Date(),
  };
  await carts.updateOne({ _id: userId }, { $set: next }, { upsert: true });
  return { ...next } as unknown as Cart;
}

export class CrossCafeteriaError extends Error {
  constructor() {
    super("This item belongs to a different cafeteria.");
    this.name = "CrossCafeteriaError";
  }
}

// Add an item, enforcing one-cafeteria-per-cart. `force` clears a cart from a
// different cafeteria first.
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

  if (items.length && existingCafeteria && existingCafeteria !== item.cafeteriaId) {
    if (!force) throw new CrossCafeteriaError();
    items = [];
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

  return writeCart(userId, item.cafeteriaId, items);
}

export async function updateCartItemQuantity(
  userId: string,
  menuItemId: string,
  quantity: number
): Promise<Cart | null> {
  const cart = await getCart(userId);
  if (!cart) return null;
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
  return writeCart(userId, cart.cafeteriaId, items);
}

export async function removeCartItem(
  userId: string,
  menuItemId: string
): Promise<Cart | null> {
  const cart = await getCart(userId);
  if (!cart) return null;
  const items = cart.items.filter((i) => i.menuItemId !== menuItemId);
  return writeCart(userId, cart.cafeteriaId, items);
}

export async function clearCart(userId: string): Promise<Cart> {
  return writeCart(userId, null, []);
}

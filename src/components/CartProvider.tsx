"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { CartItem } from "@/types/cart";

const STORAGE_KEY = "desimart-cart";
const EMPTY_CART: CartItem[] = [];

export type AddResult = "added" | "capped" | "unavailable";

/* ---------- External store (lives outside React) ---------- */

let cart: CartItem[] = EMPTY_CART;
let loaded = false;
const listeners = new Set<() => void>();

function isValidItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    Number.isInteger(v.productId) &&
    typeof v.slug === "string" &&
    typeof v.name === "string" &&
    typeof v.price === "number" &&
    typeof v.imageUrl === "string" &&
    (v.unit === null || typeof v.unit === "string") &&
    Number.isInteger(v.quantity) &&
    (v.quantity as number) >= 1 &&
    Number.isInteger(v.maxStock) &&
    (v.maxStock as number) >= 1
  );
}

function parseCart(raw: string | null): CartItem[] {
  if (!raw) return EMPTY_CART;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_CART;
    const valid = parsed.filter(isValidItem);
    return valid.length > 0 ? valid : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function getSnapshot(): CartItem[] {
  if (!loaded) {
    loaded = true;
    try {
      cart = parseCart(localStorage.getItem(STORAGE_KEY));
    } catch {
      cart = EMPTY_CART;
    }
  }
  return cart;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  // Keeps other open tabs in sync
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      cart = parseCart(event.newValue);
      loaded = true;
      emit();
    }
  }
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function setCart(next: CartItem[]) {
  cart = next;
  loaded = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the cart still works for this session
  }
  emit();
}

/* ---------- "Has the browser taken over?" flag ---------- */

const subscribeNoop = () => () => {};

/* ---------- Context ---------- */

type CartContextValue = {
  items: CartItem[];
  isHydrated: boolean;
  totalQuantity: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity: number) => AddResult;
};

const CartContext = createContext<CartContextValue | null>(null);

export default function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // false on the server and during hydration, true afterwards
  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity: number): AddResult => {
      if (item.maxStock < 1 || quantity < 1) return "unavailable";

      const current = getSnapshot();
      const existing = current.find((i) => i.productId === item.productId);
      const currentQty = existing?.quantity ?? 0;
      const wanted = currentQty + quantity;
      const finalQty = Math.min(wanted, item.maxStock);

      if (finalQty === currentQty) return "capped";

      setCart(
        existing
          ? current.map((i) =>
              i.productId === item.productId
                ? { ...i, quantity: finalQty, maxStock: item.maxStock, price: item.price }
                : i
            )
          : [...current, { ...item, quantity: finalQty }]
      );

      return wanted > item.maxStock ? "capped" : "added";
    },
    []
  );

  const totalQuantity = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({ items, isHydrated, totalQuantity, addItem }),
    [items, isHydrated, totalQuantity, addItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return context;
}
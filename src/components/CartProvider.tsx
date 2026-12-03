"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { CartItem } from "@/types/cart";
import type { ValidatedLine } from "@/types/cart-validation";
import { formatPaise, toPaise } from "@/lib/money";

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
    (v.originalPrice === null || typeof v.originalPrice === "number") &&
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
function sameItem(a: CartItem, b: CartItem): boolean {
  return (
    a.name === b.name &&
    a.slug === b.slug &&
    a.imageUrl === b.imageUrl &&
    a.unit === b.unit &&
    a.price === b.price &&
    a.originalPrice === b.originalPrice &&
    a.quantity === b.quantity &&
    a.maxStock === b.maxStock
  );
}

const subscribeNoop = () => () => {};

/* ---------- Context ---------- */

type CartContextValue = {
  items: CartItem[];
  isHydrated: boolean;
  totalQuantity: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity: number) => AddResult;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
    reconcile: (lines: ValidatedLine[]) => string[];
      clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export default function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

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
                ? {
                    ...i,
                    quantity: finalQty,
                    maxStock: item.maxStock,
                    price: item.price,
                    originalPrice: item.originalPrice,
                  }
                : i
            )
          : [...current, { ...item, quantity: finalQty }]
      );

      return wanted > item.maxStock ? "capped" : "added";
    },
    []
  );

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    const current = getSnapshot();
    const item = current.find((i) => i.productId === productId);
    if (!item) return;

    const clamped = Math.min(Math.max(1, Math.floor(quantity)), item.maxStock);
    if (clamped === item.quantity) return;

    setCart(
      current.map((i) =>
        i.productId === productId ? { ...i, quantity: clamped } : i
      )
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    const current = getSnapshot();
    setCart(current.filter((i) => i.productId !== productId));
  }, []);
    const clearCart = useCallback(() => {
    setCart(EMPTY_CART);
  }, []);
    const reconcile = useCallback((lines: ValidatedLine[]): string[] => {
    const current = getSnapshot();
    const byId = new Map(lines.map((line) => [line.productId, line]));
    const messages: string[] = [];
    const next: CartItem[] = [];

    for (const item of current) {
      const line = byId.get(item.productId);

      // Not part of this check (for example added while it was running)
      if (!line) {
        next.push(item);
        continue;
      }

      if (line.status === "unavailable") {
        messages.push(
          `${item.name} is no longer available and was removed from your cart.`
        );
        continue;
      }

      if (line.status === "out_of_stock") {
        messages.push(
          `${item.name} is out of stock and was removed from your cart.`
        );
        continue;
      }

      if (!("stock" in line)) {
        next.push(item);
        continue;
      }

      const quantity = Math.min(item.quantity, line.stock);
      if (quantity < item.quantity) {
        messages.push(
          `Only ${line.stock} of ${item.name} available. Quantity changed from ${item.quantity} to ${quantity}.`
        );
      }
      if (line.price !== item.price) {
        messages.push(
          `Price of ${line.name} changed from ${formatPaise(toPaise(item.price))} to ${formatPaise(toPaise(line.price))}.`
        );
      }

      next.push({
        ...item,
        name: line.name,
        slug: line.slug,
        imageUrl: line.imageUrl,
        unit: line.unit,
        price: line.price,
        originalPrice: line.originalPrice,
        maxStock: line.stock,
        quantity,
      });
    }

    const changed =
      next.length !== current.length ||
      next.some((item, index) => !sameItem(item, current[index]));

    if (changed) setCart(next);
    return messages;
  }, []);

  const totalQuantity = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

      const value = useMemo(
    () => ({
      items,
      isHydrated,
      totalQuantity,
      addItem,
      updateQuantity,
      removeItem,
      reconcile,
      clearCart,
    }),
    [items, isHydrated, totalQuantity, addItem, updateQuantity, removeItem, reconcile, clearCart]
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
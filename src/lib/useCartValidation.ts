"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { ValidationResponse } from "@/types/cart-validation";

export function useCartValidation() {
  const { items, isHydrated, reconcile } = useCart();
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notices, setNotices] = useState<string[]>([]);
  const started = useRef(false);

  // Runs once per page visit, when the cart is first available
  useEffect(() => {
    if (!isHydrated || started.current || items.length === 0) return;
    started.current = true;

    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Validation request failed");
        return res.json() as Promise<ValidationResponse>;
      })
      .then((data) => setNotices(reconcile(data.lines)))
      .catch(() => setFailed(true))
      .finally(() => setDone(true));
  }, [isHydrated, items, reconcile]);

  const isChecking = isHydrated && items.length > 0 && !done;

  return { isChecking, failed, notices };
}
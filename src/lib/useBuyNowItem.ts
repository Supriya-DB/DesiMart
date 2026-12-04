"use client";

import { useEffect, useState } from "react";
import type { CartItem } from "@/types/cart";
import type { ValidationResponse } from "@/types/cart-validation";

export type BuyNowState =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "unavailable"; message: string }
  | { status: "ready"; item: CartItem; notice: string | null };

export function useBuyNowItem(productId: number, quantity: number): BuyNowState {
  const [state, setState] = useState<BuyNowState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      signal: controller.signal,
      body: JSON.stringify({ items: [{ productId, quantity }] }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Validation request failed");
        return res.json() as Promise<ValidationResponse>;
      })
      .then((data) => {
        const line = data.lines.find((l) => l.productId === productId);

        if (!line) {
          setState({ status: "unavailable", message: "This product is no longer available." });
          return;
        }

        if (line.status === "ok" || line.status === "insufficient_stock") {
          const finalQty = Math.min(quantity, line.stock);

          setState({
            status: "ready",
            notice:
              finalQty < quantity
                ? `Only ${line.stock} available. Quantity changed from ${quantity} to ${finalQty}.`
                : null,
            item: {
              productId: line.productId,
              slug: line.slug,
              name: line.name,
              price: line.price,
              originalPrice: line.originalPrice,
              imageUrl: line.imageUrl,
              unit: line.unit,
              quantity: finalQty,
              maxStock: line.stock,
            },
          });
          return;
        }

        setState({
          status: "unavailable",
          message:
            line.status === "out_of_stock"
              ? "This product is out of stock."
              : "This product is no longer available.",
        });
      })
      .catch((error) => {
        if (error?.name !== "AbortError") setState({ status: "failed" });
      });

    return () => controller.abort();
  }, [productId, quantity]);

  return state;
}
"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";

type AddToCartButtonProps = {
  product: {
    id: number;
    slug: string;
    name: string;
    price: number;
    originalPrice: number | null;
    imageUrl: string;
    unit: string | null;
    stock: number;
  };
};

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [label, setLabel] = useState("Add to Cart");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear the pending timer if the card unmounts
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const inStock = product.stock > 0;

  function handleClick() {
    const result = addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        unit: product.unit,
        maxStock: product.stock,
        originalPrice: product.originalPrice,
      },
      1
    );

    setLabel(
      result === "added"
        ? "Added ✓"
        : result === "capped"
          ? "Max in cart"
          : "Unavailable"
    );

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel("Add to Cart"), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!inStock}
      aria-live="polite"
      className="w-full rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
    >
      {inStock ? label : "Out of stock"}
    </button>
  );
}
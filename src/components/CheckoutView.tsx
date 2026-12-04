"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import CartNotices from "@/components/CartNotices";
import CheckoutForm from "@/components/CheckoutForm";
import { useCartValidation } from "@/lib/useCartValidation";

export default function CheckoutView({ defaultName }: { defaultName: string }) {
  const { items, isHydrated, clearCart } = useCart();
  const { isChecking, failed, notices } = useCartValidation();

  // Once the order exists the cart is emptied. This flag keeps the form
  // mounted so the payment step can finish without the page flickering.
  const [orderStarted, setOrderStarted] = useState(false);

  if (!orderStarted) {
    if (!isHydrated || isChecking) {
      return (
        <div className="grid gap-6 lg:grid-cols-3" aria-busy="true">
          <div className="space-y-4 lg:col-span-2">
            {[0, 1].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-xl bg-gray-200" />
            ))}
          </div>
          <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
        </div>
      );
    }

    if (failed) {
      return (
        <div role="alert" className="rounded-xl border bg-white p-8 text-center">
          <p className="text-lg font-semibold">We couldn&apos;t verify your cart</p>
          <p className="mt-2 text-sm text-gray-600">
            Prices and stock must be checked before you can continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div>
          <CartNotices notices={notices} />
          <div className="rounded-xl border bg-white p-10 text-center">
            <p className="text-lg font-semibold">Nothing to check out</p>
            <p className="mt-2 text-sm text-gray-500">Your cart is empty.</p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-green-800"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      );
    }
  }

  return (
    <CheckoutForm
      defaultName={defaultName}
      items={items}
      notices={notices}
      backHref="/cart"
      backLabel="← Back to cart"
      onOrderCreated={() => {
        setOrderStarted(true);
        clearCart();
      }}
    />
  );
}
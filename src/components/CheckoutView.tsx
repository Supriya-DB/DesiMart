"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import CartNotices from "@/components/CartNotices";
import { useCartValidation } from "@/lib/useCartValidation";
import { calculateTotals } from "@/lib/cart-totals";
import { formatPaise, toPaise } from "@/lib/money";

export default function CheckoutView() {
  const { items, isHydrated } = useCart();
  const { isChecking, failed, notices } = useCartValidation();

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

  const { subtotal, savings, deliveryCharges, total } = calculateTotals(items);

  return (
    <div>
      <CartNotices notices={notices} />

      <div className="grid gap-6 lg:grid-cols-3">
        <ul className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex items-center gap-4 rounded-xl border bg-white p-4"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="64px"
                  className="object-contain p-1"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold">{item.name}</p>
                <p className="text-xs text-gray-500">
                  {item.quantity} × {formatPaise(toPaise(item.price))}
                  {item.unit ? ` · ${item.unit}` : ""}
                </p>
              </div>

              <p className="shrink-0 font-bold">
                {formatPaise(toPaise(item.price) * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-xl border bg-white p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order Summary</h2>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-600">Subtotal</dt>
              <dd>{formatPaise(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-600">Delivery charges</dt>
              <dd>{formatPaise(deliveryCharges)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>You save</dt>
                <dd>{formatPaise(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatPaise(total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-lg bg-gray-300 px-4 py-3 font-semibold text-white"
          >
            Place Order
          </button>
          <p className="mt-2 text-xs text-gray-500">
            Order placement is built in the next step.
          </p>

          <Link
            href="/cart"
            className="mt-4 block text-center text-sm font-medium text-[#176B45] hover:underline"
          >
            ← Back to cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
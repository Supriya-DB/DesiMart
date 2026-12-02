"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import CartNotices from "@/components/CartNotices";
import { useCartValidation } from "@/lib/useCartValidation";
import { calculateTotals } from "@/lib/cart-totals";
import { formatPaise, toPaise } from "@/lib/money";

export default function CartView() {
  const { items, isHydrated, updateQuantity, removeItem } = useCart();
  const { isChecking, failed, notices } = useCartValidation();

  if (!isHydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-3" aria-busy="true">
        <div className="space-y-4 lg:col-span-2">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl bg-gray-200" />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <CartNotices notices={notices} />
        <div className="rounded-xl border bg-white p-10 text-center">
          <p className="text-lg font-semibold">Your cart is empty</p>
          <p className="mt-2 text-sm text-gray-500">Total: {formatPaise(0)}</p>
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
        <ul className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const hasDiscount =
              item.originalPrice !== null && item.originalPrice > item.price;
            const atMax = item.quantity >= item.maxStock;

            return (
              <li
                key={item.productId}
                className="flex gap-4 rounded-xl border bg-white p-4"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-50"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-contain p-1"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="line-clamp-2 text-sm font-semibold hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.unit && (
                        <p className="text-xs text-gray-500">{item.unit}</p>
                      )}
                    </div>

                    <p className="shrink-0 font-bold">
                      {formatPaise(toPaise(item.price) * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[#176B45]">
                      {formatPaise(toPaise(item.price))}
                    </span>
                    {hasDiscount && item.originalPrice !== null && (
                      <span className="text-xs text-gray-400 line-through">
                        {formatPaise(toPaise(item.originalPrice))}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="h-9 w-9 text-lg hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300"
                      >
                        −
                      </button>
                      <span
                        className="w-10 text-center text-sm font-semibold"
                        aria-live="polite"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        disabled={atMax}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="h-9 w-9 text-lg hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-sm font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  {atMax && (
                    <p className="text-xs text-gray-500">
                      Only {item.maxStock} available.
                    </p>
                  )}
                </div>
              </li>
            );
          })}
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

          <Link
            href="/checkout"
            className="mt-5 block w-full rounded-lg bg-[#F4A340] px-4 py-3 text-center font-semibold text-[#25352D] hover:bg-[#e8952f]"
          >
            Proceed to Checkout
          </Link>

          <p
            aria-live="polite"
            className="mt-2 min-h-4 text-xs text-gray-500"
          >
            {isChecking
              ? "Checking latest prices and stock..."
              : failed
                ? "Couldn't verify prices right now. We'll check again at checkout."
                : ""}
          </p>
        </aside>
      </div>
    </div>
  );
}
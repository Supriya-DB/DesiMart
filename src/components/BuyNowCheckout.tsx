"use client";

import Link from "next/link";
import CheckoutForm from "@/components/CheckoutForm";
import { useBuyNowItem } from "@/lib/useBuyNowItem";

type BuyNowCheckoutProps = {
  defaultName: string;
  productId: number;
  quantity: number;
};

export default function BuyNowCheckout({
  defaultName,
  productId,
  quantity,
}: BuyNowCheckoutProps) {
  const state = useBuyNowItem(productId, quantity);

  if (state.status === "loading") {
    return (
      <div className="grid gap-6 lg:grid-cols-3" aria-busy="true">
        <div className="space-y-4 lg:col-span-2">
          <div className="h-24 animate-pulse rounded-xl bg-gray-200" />
        </div>
        <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
      </div>
    );
  }

  if (state.status === "failed") {
    return (
      <div role="alert" className="rounded-xl border bg-white p-8 text-center">
        <p className="text-lg font-semibold">We couldn&apos;t verify this product</p>
        <p className="mt-2 text-sm text-gray-600">
          Price and stock must be checked before you can continue.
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

  if (state.status === "unavailable") {
    return (
      <div role="alert" className="rounded-xl border bg-white p-10 text-center">
        <p className="text-lg font-semibold">{state.message}</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-green-800"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <CheckoutForm
      defaultName={defaultName}
      items={[state.item]}
      notices={state.notice ? [state.notice] : []}
      backHref={`/products/${state.item.slug}`}
      backLabel="← Back to product"
    />
  );
}
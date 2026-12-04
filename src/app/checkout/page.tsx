import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import CheckoutView from "@/components/CheckoutView";
import BuyNowCheckout from "@/components/BuyNowCheckout";

type CheckoutPageProps = {
  searchParams: Promise<{
    buyNow?: string | string[];
    qty?: string | string[];
  }>;
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const params = await searchParams;
  const rawBuyNow = first(params.buyNow);
  const rawQty = first(params.qty);

  // The URL is user input: validate before anything else
  let buyNow: { productId: number; quantity: number } | null = null;

  if (rawBuyNow !== undefined) {
    if (!/^\d{1,10}$/.test(rawBuyNow)) notFound();
    if (rawQty !== undefined && !/^\d{1,4}$/.test(rawQty)) notFound();

    const productId = Number(rawBuyNow);
    const quantity = rawQty === undefined ? 1 : Number(rawQty);

    if (
      productId < 1 ||
      productId > 2147483647 ||
      quantity < 1 ||
      quantity > 1000
    ) {
      notFound();
    }

    buyNow = { productId, quantity };
  }

  const user = await getCurrentUser();

  if (!user) {
    const next = buyNow
      ? `/checkout?buyNow=${buyNow.productId}&qty=${buyNow.quantity}`
      : "/checkout";
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">
        Signed in as {user.name}
        {buyNow ? " · Buying this item only. Your cart is unchanged." : ""}
      </p>

      {buyNow ? (
        <BuyNowCheckout
          defaultName={user.name}
          productId={buyNow.productId}
          quantity={buyNow.quantity}
        />
      ) : (
        <CheckoutView defaultName={user.name} />
      )}
    </main>
  );
}
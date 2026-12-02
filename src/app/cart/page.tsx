import CartView from "@/components/CartView";

export default function CartPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold">Your Cart</h1>
      <CartView />
    </main>
  );
}
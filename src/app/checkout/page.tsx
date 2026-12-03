import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import CheckoutView from "@/components/CheckoutView";

export default async function CheckoutPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/checkout");
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">
        Signed in as {user.name}
      </p>
      <CheckoutView defaultName={user.name} />
    </main>
  );
}
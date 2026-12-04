import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatPaise, toPaise } from "@/lib/money";
import PayNowButton from "@/components/PayNowButton";

type OrderPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const PLACEHOLDER_IMAGE =
  "https://placehold.co/600x600/F8F7F2/176B45/png?text=Product";

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: "Unpaid",
  PAID: "Paid",
  FAILED: "Failed",
};

// Fixed time zone so server and users always see the same time
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const money = (value: unknown) => formatPaise(toPaise(Number(value)));

export default async function OrderPage({ params }: OrderPageProps) {
  const { id: rawId } = await params;

  // The URL is user input: accept only a plain positive integer
  if (!/^\d{1,10}$/.test(rawId)) notFound();
  const id = Number(rawId);
  if (id < 1 || id > 2147483647) notFound();

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=/orders/${id}`);
  }

  // Ownership is part of the query: someone else's order is simply "not found"
  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    select: {
      id: true,
      status: true,
      paymentStatus: true,
      subtotal: true,
      deliveryCharge: true,
      total: true,
      shippingName: true,
      shippingPhone: true,
      shippingAddress: true,
      shippingCity: true,
      shippingState: true,
      shippingPincode: true,
      createdAt: true,
      items: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          productName: true,
          unit: true,
          imageUrl: true,
          unitPrice: true,
          quantity: true,
          lineTotal: true,
        },
      },
    },
  });

  if (!order) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-xl border bg-white p-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#176B45]">
          Order placed
        </p>
        <h1 className="mt-2 text-3xl font-bold">Thank you, {user.name}!</h1>
        <p className="mt-2 text-gray-600">
          Your order <span className="font-semibold">#{order.id}</span> was
          placed on {dateFormatter.format(order.createdAt)}.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="rounded-full bg-gray-100 px-3 py-1 font-medium">
            Order: {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </span>
          <span className="rounded-full bg-gray-100 px-3 py-1 font-medium">
            Payment:{" "}
            {PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus}
          </span>
        </div>

                {order.paymentStatus === "UNPAID" && order.status === "PENDING" && (
          <div className="mt-5">
            <p className="mb-3 text-sm text-gray-600">
              Your order is waiting for payment. Complete it to confirm your
              order.
            </p>
            <PayNowButton orderId={order.id} />
          </div>
        )}

        {order.paymentStatus === "PAID" && (
          <p className="mt-3 text-xs text-gray-500">
            Payment received. Thank you!
          </p>
        )}
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <section className="md:col-span-2">
          <h2 className="mb-3 text-lg font-semibold">Items</h2>

          <ul className="space-y-3">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-4 rounded-xl border bg-white p-4"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                  <Image
                    src={item.imageUrl?.trim() || PLACEHOLDER_IMAGE}
                    alt={item.productName}
                    fill
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold">
                    {item.productName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {item.quantity} × {money(item.unitPrice)}
                    {item.unit ? ` · ${item.unit}` : ""}
                  </p>
                </div>

                <p className="shrink-0 font-bold">{money(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <section className="rounded-xl border bg-white p-5">
            <h2 className="text-lg font-semibold">Order Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-600">Subtotal</dt>
                <dd>{money(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Delivery charges</dt>
                <dd>{money(order.deliveryCharge)}</dd>
              </div>
              <div className="flex justify-between border-t pt-3 text-base font-bold">
                <dt>Total</dt>
                <dd>{money(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border bg-white p-5">
            <h2 className="text-lg font-semibold">Delivery address</h2>
            <address className="mt-3 space-y-0.5 text-sm not-italic text-gray-700">
              <p className="font-semibold">{order.shippingName}</p>
              <p>{order.shippingAddress}</p>
              <p>
                {order.shippingCity}, {order.shippingState}{" "}
                {order.shippingPincode}
              </p>
              <p className="pt-1">Mobile: {order.shippingPhone}</p>
            </address>
          </section>
        </aside>
      </div>

      <div className="mt-8 text-center">
        <Link
          href="/"
          className="inline-block rounded-lg bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-green-800"
        >
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
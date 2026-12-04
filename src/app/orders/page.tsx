import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatPaise, toPaise } from "@/lib/money";
import Pagination from "@/components/Pagination";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  formatOrderDate,
} from "@/lib/order-format";

const PAGE_SIZE = 10;

const PLACEHOLDER_IMAGE =
  "https://placehold.co/600x600/F8F7F2/176B45/png?text=Product";

const PAYMENT_PILL: Record<string, string> = {
  PAID: "bg-green-100 text-green-800",
  UNPAID: "bg-amber-100 text-amber-800",
  FAILED: "bg-red-100 text-red-700",
};

const STATUS_PILL: Record<string, string> = {
  CANCELLED: "bg-red-100 text-red-700",
};

type OrdersPageProps = {
  searchParams: Promise<{
    page?: string | string[];
  }>;
};

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const { page } = await searchParams;

  // Read and sanitize ?page=
  const rawPage = Array.isArray(page) ? page[0] : page;
  const parsedPage = Number(rawPage);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/orders");
  }

  const totalOrders = await prisma.order.count({
    where: { userId: user.id },
  });
  const totalPages = Math.max(1, Math.ceil(totalOrders / PAGE_SIZE));

  // Page number beyond the last page
  if (currentPage > totalPages) {
    notFound();
  }

  const orders =
    totalOrders === 0
      ? []
      : await prisma.order.findMany({
          where: { userId: user.id },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: (currentPage - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
          select: {
            id: true,
            status: true,
            paymentStatus: true,
            total: true,
            createdAt: true,
            _count: { select: { items: true } },
            items: {
              orderBy: { id: "asc" },
              take: 3,
              select: { id: true, productName: true, imageUrl: true },
            },
          },
        });

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">My Orders</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">
        {totalOrders === 0
          ? "No orders yet"
          : `${totalOrders} ${totalOrders === 1 ? "order" : "orders"}`}
      </p>

      {orders.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <p className="text-lg font-semibold">
            You haven&apos;t placed any orders yet
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-green-800"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {orders.map((order) => {
              const itemCount = order._count.items;
              const hiddenCount = itemCount - order.items.length;

              return (
                <li key={order.id}>
                  <Link
                    href={`/orders/${order.id}`}
                    className="block rounded-xl border border-gray-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#176B45]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">Order #{order.id}</p>
                        <p className="text-xs text-gray-500">
                          {formatOrderDate(order.createdAt)} · {itemCount}{" "}
                          {itemCount === 1 ? "item" : "items"}
                        </p>
                      </div>

                      <p className="text-lg font-bold">
                        {formatPaise(toPaise(Number(order.total)))}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="relative h-12 w-12 overflow-hidden rounded-lg bg-gray-50"
                          >
                            <Image
                              src={item.imageUrl?.trim() || PLACEHOLDER_IMAGE}
                              alt={item.productName}
                              fill
                              sizes="48px"
                              className="object-contain p-1"
                            />
                          </div>
                        ))}
                        {hiddenCount > 0 && (
                          <span className="text-xs text-gray-500">
                            +{hiddenCount} more
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                        <span
                          className={`rounded-full px-3 py-1 ${
                            STATUS_PILL[order.status] ?? "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status] ?? order.status}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 ${
                            PAYMENT_PILL[order.paymentStatus] ??
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {PAYMENT_STATUS_LABELS[order.paymentStatus] ??
                            order.paymentStatus}
                        </span>
                        <span className="text-[#176B45]">View →</span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <Pagination
            basePath="/orders"
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </>
      )}
    </main>
  );
}
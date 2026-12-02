
import Link from "next/link";
import { prisma } from "@/lib/prisma";
export const revalidate = 60;

export default async function ProductsPage() {
  const categories = await prisma.category.findMany({
    where: {
      products: {
        some: {
          isActive: true,
        },
      },
    },
    include: {
      _count: {
        select: {
          products: {
            where: {
              isActive: true,
            },
          },
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mb-8">
        <h1 className="text-3xl font-bold">Shop by Category</h1>
        <p className="mt-2 text-gray-600">
          Explore our products by selecting a category.
        </p>
      </section>

      {categories.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No categories available.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="rounded-xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
            >
              <h2 className="text-lg font-semibold text-[#176B45]">
                {category.name}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {category._count.products} products
              </p>

              <p className="mt-4 text-sm font-medium text-[#176B45]">
                Explore Category →
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

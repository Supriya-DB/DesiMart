import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 12;

type CategoryPageProps = {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    page?: string | string[];
  }>;
};

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const { page } = await searchParams;

  // Read and sanitize ?page=
  const rawPage = Array.isArray(page) ? page[0] : page;
  const parsedPage = Number(rawPage);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) {
    notFound();
  }

  const where = {
    categoryId: category.id,
    isActive: true,
  };

  const totalProducts = await prisma.product.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));

  // Page number beyond the last page
  if (currentPage > totalPages) {
    notFound();
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { id: "asc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      images: {
        orderBy: { position: "asc" },
      },
    },
  });

  const firstItem = totalProducts === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastItem = firstItem + products.length - (totalProducts === 0 ? 0 : 1);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/products"
          className="text-sm font-medium text-[#176B45] hover:underline"
        >
          ← All Categories
        </Link>

        <h1 className="mt-4 text-3xl font-bold">{category.name}</h1>

        <p className="mt-2 text-gray-600">
          {totalProducts === 0
            ? "0 products available"
            : `Showing ${firstItem}–${lastItem} of ${totalProducts} products`}
        </p>
      </div>

      {products.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No products available in this category.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 items-stretch gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
              id={product.id}
              unit={product.unit}
              stock={product.stock}
                key={product.id}
                slug={product.slug}
                name={product.name}
                price={Number(product.price)}
                originalPrice={
                  product.originalPrice === null
                    ? null
                    : Number(product.originalPrice)
                }
                category={category.name}
                imageUrl={
                  product.images[0]?.url?.trim() ||
                  "https://placehold.co/600x600/F8F7F2/176B45/png?text=Product"
                }
                preload={index === 0}
                eager={index < 4}
              />
            ))}
          </div>

          <Pagination
            basePath={`/categories/${category.slug}`}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </>
      )}
    </main>
  );
}
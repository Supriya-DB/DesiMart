
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

const PAGE_SIZE = 12;

type ProductListingProps = {
  page: number;
};

export default async function ProductListing({
  page,
}: ProductListingProps) {
  const totalProducts = await prisma.product.count({
    where: { isActive: true },
  });

  const totalPages = Math.ceil(totalProducts / PAGE_SIZE);

  if (page < 1 || page > Math.max(totalPages, 1)) {
    return <div className="py-16 text-center">Page not found.</div>;
  }

  const products = await prisma.product.findMany({
    where: { isActive: true },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    orderBy: { id: "asc" },
    include: {
      category: true,
      images: {
        orderBy: { position: "asc" },
      },
    },
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">All Products</h1>
        <p className="mt-2 text-gray-600">
          Explore our collection of products.
        </p>
        <p className="mt-1 text-sm text-gray-500">
          Showing {products.length} of {totalProducts} products
        </p>
      </div>

      {products.length === 0 ? (
        <p>No products available.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product,index) => (
            <ProductCard
            id={product.id}
            unit={product.unit}
            stock={product.stock}
              key={product.id}
              slug={product.slug}
              name={product.name}
              price={Number(product.price)}
              showAddToCart={false}
              originalPrice={
                product.originalPrice === null
                  ? null
                  : Number(product.originalPrice)
              }
              category={product.category.name}
              imageUrl={
                product.images[0]?.url ??
                "https://placehold.co/600x600?text=Product"
              }
              preload={index === 0}
              eager={index < 4}
            />
          ))}
        </div>
      )}

      <div className="mt-10 flex items-center justify-center gap-4">
        {page > 1 && (
          <Link
            href={
              page === 2
                ? "/"
                : `/products/page/${page - 1}`
            }
            className="rounded border px-4 py-2"
          >
            Previous
          </Link>
        )}

        <span className="text-sm text-gray-600">
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        {page < totalPages && (
          <Link
            href={`/products/page/${page + 1}`}
            className="rounded border px-4 py-2"
          >
            Next
          </Link>
        )}
      </div>
    </main>
  );
}

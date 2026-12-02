
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductPurchase from "@/components/ProductPurchase";

export const revalidate = 60;

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: {
        orderBy: { position: "asc" },
      },
    },
  });

  if (!product || !product.isActive) {
    notFound();
  }

  const price = Number(product.price);

  const originalPrice =
    product.originalPrice === null
      ? null
      : Number(product.originalPrice);

  const hasDiscount =
    originalPrice !== null && originalPrice > price;

  const discountPercent = hasDiscount
    ? Math.round(
        ((originalPrice - price) / originalPrice) * 100
      )
    : 0;

  const inStock = product.stock > 0;

  const imageUrl =
    product.images[0]?.url?.trim() ||
    "https://placehold.co/600x600/F8F7F2/176B45/png?text=Product";

  const specifications =
    product.specifications &&
    typeof product.specifications === "object" &&
    !Array.isArray(product.specifications)
      ? Object.entries(
          product.specifications as Record<string, unknown>
        )
      : [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-gray-500">
        <Link href="/products" className="hover:underline">
          Categories
        </Link>

        <span className="mx-2">/</span>

        <Link
          href={`/categories/${product.category.slug}`}
          className="hover:underline"
        >
          {product.category.name}
        </Link>

        <span className="mx-2">/</span>

        <span className="text-gray-700">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-white">
          <Image
            src={imageUrl}
            alt={product.images[0]?.altText || product.name}
            fill
            preload
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-6"
          />
        </div>

        {/* Product Details */}
        <div>
          {product.brand && (
            <p className="text-sm text-gray-500">
              {product.brand}
            </p>
          )}

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            {product.name}
          </h1>

          {product.unit && (
            <p className="mt-1 text-sm text-gray-500">
              {product.unit}
            </p>
          )}

          {/* Price */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold text-[#176B45]">
              ₹{price.toFixed(2)}
            </span>

            {hasDiscount && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  ₹{originalPrice!.toFixed(2)}
                </span>

                <span className="rounded-full bg-[#F4A340]/20 px-2 py-1 text-sm font-semibold text-[#8a5a10]">
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>
          

          {/* Stock */}
          <p
            className={`mt-4 text-sm font-medium ${
              inStock ? "text-green-700" : "text-red-600"
            }`}
          >
            {inStock
              ? `In stock (${product.stock} available)`
              : "Out of stock"}
          </p>
            <div className="mt-6">
            <ProductPurchase
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price,
                imageUrl,
                unit: product.unit,
                stock: product.stock,
              }}
            />
          </div>

          

          {/* Description */}
          <section className="mt-8">
            <h2 className="text-lg font-semibold">
              Description
            </h2>

            <p className="mt-2 text-gray-600">
              {product.description}
            </p>
          </section>

          {/* Specifications */}
          {specifications.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold">
                Specifications
              </h2>

              <dl className="mt-2 divide-y rounded-lg border bg-white">
                {specifications.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between gap-4 px-4 py-2 text-sm"
                  >
                    <dt className="text-gray-500">
                      {key}
                    </dt>

                    <dd className="text-right font-medium">
                      {String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

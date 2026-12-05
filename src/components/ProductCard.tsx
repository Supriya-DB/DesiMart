import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";

type ProductCardProps = {
  id: number;
  slug: string;
  name: string;
  price: number;
  originalPrice: number | null;
  category: string;
  imageUrl: string;
  unit: string | null;
  stock: number;
  showAddToCart?: boolean;
  preload?: boolean;
  eager?: boolean;
};

export default function ProductCard({
  id,
  slug,
  name,
  price,
  originalPrice,
  category,
  imageUrl,
  unit,
  stock,
  showAddToCart = true,
  preload = false,
  eager = false
}: ProductCardProps) {
  const safeImageUrl =
    imageUrl?.trim() ||
    "https://placehold.co/600x600/F8F7F2/176B45/png?text=Product";

  const discount =
    originalPrice !== null && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const outOfStock = stock <= 0;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-3 transition hover:-translate-y-1 hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-[#176B45]">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#F8F7F2]">
        <Image
          src={safeImageUrl}
          alt={name}
          fill
          sizes="(max-width: 640px) calc((100vw - 72px) / 2), (max-width: 1024px) 30vw, 22vw"
          className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          preload={preload}
          loading={preload ? "eager" : "lazy"}
          fetchPriority={preload ? "high" : "auto"}
        />

        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          <span className="rounded-md bg-[#176B45] px-2 py-1 text-xs font-medium text-white">
            {category}
          </span>
          {discount > 0 && (
            <span className="rounded-md bg-[#F4A340] px-2 py-1 text-xs font-semibold text-[#25352D]">
              {discount}% OFF
            </span>
          )}
          {outOfStock && (
            <span className="rounded-md bg-gray-700 px-2 py-1 text-xs font-medium text-white">
              Out of stock
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h2 className="line-clamp-2 min-h-12 font-semibold">
          <Link
            href={`/products/${slug}`}
            className="outline-none after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h2>

        <div className="mt-2 flex items-center gap-2 border-t border-gray-100 pt-2">
          {discount > 0 && originalPrice !== null && (
            <span className="text-xs text-gray-600 line-through">
              ₹{originalPrice.toFixed(2)}
            </span>
          )}
          <span className="font-bold text-[#176B45]">₹{price.toFixed(2)}</span>
          {unit && (
            <span className="ml-auto truncate text-xs text-gray-500">
              {unit}
            </span>
          )}
        </div>

        {showAddToCart && (
          <div className="relative z-10 mt-auto pt-3">
            <AddToCartButton
              product={{
                id,
                slug,
                name,
                price,
                originalPrice,
                imageUrl: safeImageUrl,
                unit,
                stock,
              }}
            />
          </div>
        )}
      </div>
    </article>
  );
}
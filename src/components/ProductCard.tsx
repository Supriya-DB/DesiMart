import Image from "next/image";
import Link from "next/link";
type ProductCardProps = {
  slug: string;
  name: string;
  price: number;
  originalPrice: number ;
  category: string;
  imageUrl: string;
};

export default function ProductCard({
  slug,
  name,
  price,
  originalPrice,
  category,
  imageUrl,
}: ProductCardProps) {
  const discount = Math.round(
    ((originalPrice - price) / originalPrice) * 100
  );
  const safeImageUrl =
  imageUrl?.trim() ||
  "https://placehold.co/600x600/F8F7F2/176B45/png?text=Product";

  return (
    
<div className="flex h-full flex-col overflow-hidden rounded-xl border bg-white p-3">
  {/* Product image */}
  <Link
    href={`/products/${slug}`}
    className="relative mb-3 block aspect-square overflow-hidden rounded-lg bg-gray-50"
  >
    <Image
      src={safeImageUrl}
      alt={name}
      fill
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
      className="object-contain p-3"
    />
  </Link>

  {/* Product information */}
  <div className="flex flex-1 flex-col">
    <p className="mb-1 text-xs text-gray-500">
      {category}
    </p>

    <Link href={`/products/${slug}`}>
      <h2 className="line-clamp-2 min-h-12 text-sm font-semibold">
        {name}
      </h2>
    </Link>

    <div className="mt-2 flex items-center gap-2">
      <span className="font-bold text-green-700">
        ₹{price.toFixed(2)}
      </span>

      {originalPrice !== null && (
        <span className="text-xs text-gray-400 line-through">
          ₹{originalPrice.toFixed(2)}
        </span>
      )}
    </div>

    {/* Add to Cart stays at the bottom */}
    <div className="mt-auto pt-4">
      <button
        className="w-full rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800"
      >
        Add to Cart
      </button>
    </div>
  </div>
</div>

  );
}

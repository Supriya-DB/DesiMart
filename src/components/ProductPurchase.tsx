"use client";

import { useState } from "react";
import QuantitySelector from "@/components/QuantitySelector";
import { useCart } from "@/components/CartProvider";
import { useRouter } from "next/navigation";

type ProductPurchaseProps = {
  product: {
    id: number;
    slug: string;
    name: string;
    price: number;
    imageUrl: string;
    unit: string | null;
    stock: number;
  };
};

export default function ProductPurchase({ product }: ProductPurchaseProps) {
  const { addItem } = useCart();
    const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const inStock = product.stock > 0;

  function handleAddToCart() {
    const result = addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        originalPrice: product.price,
        imageUrl: product.imageUrl,
        unit: product.unit,
        maxStock: product.stock,
      },
      quantity
    );

    if (result === "added") {
      setMessage("Added to cart.");
    } else if (result === "capped") {
      setMessage(`Only ${product.stock} available. Your cart has the maximum.`);
    } else {
      setMessage("This product is unavailable.");
    }
  }

  return (
    <div>
      {inStock && (
        <QuantitySelector value={quantity} onChange={setQuantity} max={product.stock} />
      )}

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock}
          className="flex-1 rounded-lg bg-[#176B45] px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          Add to Cart
        </button>
                <button
          type="button"
          onClick={() =>
            router.push(`/checkout?buyNow=${product.id}&qty=${quantity}`)
          }
          disabled={!inStock}
          className="flex-1 rounded-lg bg-[#F4A340] px-4 py-3 font-semibold text-[#25352D] hover:bg-[#e8952f] disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          Buy Now
        </button>
      </div>

      <p aria-live="polite" className="mt-3 min-h-5 text-sm text-gray-600">
        {message}
      </p>
    </div>
  );
}
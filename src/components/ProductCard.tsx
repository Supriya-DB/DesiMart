
type ProductCardProps = {
  name: string;
  price: number;
  originalPrice: number;
  category: string;
  image: string;
};

export default function ProductCard({
  name,
  price,
  originalPrice,
  category,
  image,
}: ProductCardProps) {
  const discount = Math.round(
    ((originalPrice - price) / originalPrice) * 100
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition">

      <div className="h-44 bg-[#F8F7F2] flex items-center justify-center">
        <span className="text-7xl">{image}</span>
      </div>

      <div className="p-4">
        <p className="text-sm text-gray-500">{category}</p>

        <h3 className="font-semibold text-lg mt-1">
          {name}
        </h3>

        <div className="flex items-center gap-2 mt-3">
          <span className="text-lg font-bold text-[#176B45]">
            ₹{price}
          </span>

          <span className="text-sm text-gray-400 line-through">
            ₹{originalPrice}
          </span>

          <span className="text-sm text-green-700 font-medium">
            {discount}% OFF
          </span>
        </div>

        <button className="w-full mt-4 bg-[#176B45] text-white py-2 rounded-lg hover:bg-[#125638] transition">
          Add to Cart
        </button>
      </div>
    </div>
  );
}

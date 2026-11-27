
import ProductCard from "@/components/ProductCard";

const products = [
  {
    id: 1,
    name: "Fresh Apples",
    price: 120,
    originalPrice: 150,
    category: "Fruits",
    image: "🍎",
  },
  {
    id: 2,
    name: "Fresh Milk",
    price: 45,
    originalPrice: 55,
    category: "Dairy",
    image: "🥛",
  },
  {
    id: 3,
    name: "Organic Carrots",
    price: 60,
    originalPrice: 80,
    category: "Vegetables",
    image: "🥕",
  },
  {
    id: 4,
    name: "Fresh Bread",
    price: 35,
    originalPrice: 45,
    category: "Bakery",
    image: "🍞",
  },
  {
    id: 5,
    name: "smile",
    price: 20,
    originalPrice: 20,
    category: "toy",
    image: "😊",
  },
];

export default function Home() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-10">

      <h1 className="text-3xl font-bold mb-2">
        Featured Products
      </h1>

      <p className="text-gray-500 mb-8">
        Explore our fresh products.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            name={product.name}
            price={product.price}
            originalPrice={product.originalPrice}
            category={product.category}
            image={product.image}
          />
        ))}
      </div>

    </main>
  );
}

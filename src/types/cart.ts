export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  price: number;
  originalPrice: number | null;
  imageUrl: string;
  unit: string | null;
  quantity: number;
  maxStock: number;
};
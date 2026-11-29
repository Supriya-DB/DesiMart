export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  price: number;
  imageUrl: string;
  unit: string | null;
  quantity: number;
  maxStock: number;
};
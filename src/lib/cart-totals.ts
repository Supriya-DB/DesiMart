import type { CartItem } from "@/types/cart";
import { toPaise } from "@/lib/money";

export function calculateTotals(items: CartItem[]) {
  const subtotal = items.reduce(
    (sum, i) => sum + toPaise(i.price) * i.quantity,
    0
  );

  const savings = items.reduce((sum, i) => {
    if (i.originalPrice !== null && i.originalPrice > i.price) {
      return sum + (toPaise(i.originalPrice) - toPaise(i.price)) * i.quantity;
    }
    return sum;
  }, 0);

  const deliveryCharges = 0;
  const total = subtotal + deliveryCharges;

  return { subtotal, savings, deliveryCharges, total };
}
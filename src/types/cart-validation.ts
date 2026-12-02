export type ValidatedLine =
  | {
      productId: number;
      status: "unavailable" | "out_of_stock";
    }
  | {
      productId: number;
      status: "ok" | "insufficient_stock";
      name: string;
      slug: string;
      imageUrl: string;
      unit: string | null;
      price: number;
      originalPrice: number | null;
      stock: number;
    };

export type ValidationResponse = {
  lines: ValidatedLine[];
};
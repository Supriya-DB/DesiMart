import "server-only";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { ValidatedLine } from "@/types/cart-validation";

const PLACEHOLDER_IMAGE =
  "https://placehold.co/600x600/F8F7F2/176B45/png?text=Product";

export const cartRequestSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive().max(2147483647),
        quantity: z.number().int().min(1).max(1000),
      })
    )
    .max(50),
});

export async function validateCartLines(
  items: { productId: number; quantity: number }[]
): Promise<ValidatedLine[]> {
  // Merge duplicate product ids so each product is checked once
  const requested = new Map<number, number>();
  for (const item of items) {
    requested.set(
      item.productId,
      (requested.get(item.productId) ?? 0) + item.quantity
    );
  }

  const ids = [...requested.keys()];
  if (ids.length === 0) return [];

  // One query for the whole cart
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      originalPrice: true,
      stock: true,
      unit: true,
      isActive: true,
      images: {
        orderBy: { position: "asc" },
        take: 1,
        select: { url: true },
      },
    },
  });

  const byId = new Map(products.map((p) => [p.id, p]));

  return ids.map((id): ValidatedLine => {
    const quantity = requested.get(id) ?? 1;
    const product = byId.get(id);

    if (!product || !product.isActive) {
      return { productId: id, status: "unavailable" };
    }
    if (product.stock <= 0) {
      return { productId: id, status: "out_of_stock" };
    }

    return {
      productId: id,
      status: product.stock < quantity ? "insufficient_stock" : "ok",
      name: product.name,
      slug: product.slug,
      imageUrl: product.images[0]?.url?.trim() || PLACEHOLDER_IMAGE,
      unit: product.unit,
      price: Number(product.price),
      originalPrice:
        product.originalPrice === null ? null : Number(product.originalPrice),
      stock: product.stock,
    };
  });
}
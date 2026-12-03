"use server";

import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { toPaise } from "@/lib/money";

export type PlaceOrderInput = {
  idempotencyKey: string;
  expectedTotal: number; // paise, the total the user saw on screen
  items: { productId: number; quantity: number }[];
  shipping: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
};

export type PlaceOrderResult =
  | { status: "success"; orderId: number }
  | { status: "unauthenticated" }
  | {
      status: "invalid";
      message: string;
      fieldErrors?: Record<string, string[] | undefined>;
    }
  | { status: "changed"; message: string }
  | { status: "error"; message: string };

const shippingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the recipient's name.")
    .max(50, "Name must be at most 50 characters."),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(
      z
        .string()
        .regex(
          /^(\+91|91|0)?[6-9]\d{9}$/,
          "Enter a valid 10-digit mobile number."
        )
    )
    .transform((value) => value.slice(-10)),
  address: z
    .string()
    .trim()
    .min(5, "Enter the full delivery address.")
    .max(200, "Address must be at most 200 characters."),
  city: z
    .string()
    .trim()
    .min(2, "Enter the city.")
    .max(60, "City must be at most 60 characters."),
  state: z
    .string()
    .trim()
    .min(2, "Enter the state.")
    .max(60, "State must be at most 60 characters."),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit pincode."),
});

const orderSchema = z.object({
  idempotencyKey: z.uuid(),
  expectedTotal: z.number().int().min(0).max(100_000_000),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive().max(2147483647),
        quantity: z.number().int().min(1).max(1000),
      })
    )
    .min(1)
    .max(50),
});

// Thrown inside the transaction to roll everything back
class OrderError extends Error {
  result: PlaceOrderResult;
  constructor(result: PlaceOrderResult) {
    super("OrderError");
    this.result = result;
  }
}

const toMoney = (paise: number) => (paise / 100).toFixed(2);

export async function placeOrder(
  input: PlaceOrderInput
): Promise<PlaceOrderResult> {
  // 1. Who is calling? A Server Action is a public endpoint.
  const user = await getCurrentUser();
  if (!user) return { status: "unauthenticated" };

  // 2. Validate delivery details
  const shippingParsed = shippingSchema.safeParse(input?.shipping);
  if (!shippingParsed.success) {
    return {
      status: "invalid",
      message: "Please check your delivery details.",
      fieldErrors: z.flattenError(shippingParsed.error).fieldErrors,
    };
  }

  // 3. Validate the rest of the request
  const orderParsed = orderSchema.safeParse(input);
  if (!orderParsed.success) {
    return {
      status: "invalid",
      message: "Your cart could not be processed. Please refresh and try again.",
    };
  }

  const shipping = shippingParsed.data;
  const { idempotencyKey, expectedTotal, items } = orderParsed.data;

  // Merge duplicate products, then sort by id so concurrent orders
  // always lock rows in the same order (prevents deadlocks)
  const merged = new Map<number, number>();
  for (const item of items) {
    merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.quantity);
  }
  const sortedEntries = [...merged.entries()].sort((a, b) => a[0] - b[0]);
  const ids = sortedEntries.map(([id]) => id);

  try {
    const orderId = await prisma.$transaction(
      async (tx) => {
        // 4. Same key already used by this user? Return that order.
        const existing = await tx.order.findUnique({
          where: {
            userId_idempotencyKey: { userId: user.id, idempotencyKey },
          },
          select: { id: true },
        });
        if (existing) return existing.id;

        // 5. Read the real products from PostgreSQL
        const products = await tx.product.findMany({
          where: { id: { in: ids } },
          select: {
            id: true,
            name: true,
            price: true,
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

        // 6. Build the order lines using DATABASE prices
        let subtotal = 0;
        const lines = sortedEntries.map(([productId, quantity]) => {
          const product = byId.get(productId);
          if (!product || !product.isActive) {
            throw new OrderError({
              status: "changed",
              message: "An item in your cart is no longer available.",
            });
          }

          const unitPaise = toPaise(Number(product.price));
          const linePaise = unitPaise * quantity;
          subtotal += linePaise;

          return {
            productId,
            quantity,
            name: product.name,
            unit: product.unit,
            imageUrl: product.images[0]?.url ?? null,
            unitPaise,
            linePaise,
          };
        });

        const deliveryPaise = 0;
        const totalPaise = subtotal + deliveryPaise;

        // 7. The user must be charged what they saw
        if (totalPaise !== expectedTotal) {
          throw new OrderError({
            status: "changed",
            message: `Prices have changed. Your new total is ₹${toMoney(totalPaise)}.`,
          });
        }

        // 8. Take stock atomically: only succeeds if enough stock remains
        for (const line of lines) {
          const result = await tx.product.updateMany({
            where: {
              id: line.productId,
              isActive: true,
              stock: { gte: line.quantity },
            },
            data: { stock: { decrement: line.quantity } },
          });

          if (result.count === 0) {
            throw new OrderError({
              status: "changed",
              message: `${line.name} doesn't have enough stock for the quantity in your cart.`,
            });
          }
        }

        // 9. Create the order and its items together
        const order = await tx.order.create({
          data: {
            idempotencyKey,
            subtotal: toMoney(subtotal),
            deliveryCharge: toMoney(deliveryPaise),
            total: toMoney(totalPaise),
            shippingName: shipping.name,
            shippingPhone: shipping.phone,
            shippingAddress: shipping.address,
            shippingCity: shipping.city,
            shippingState: shipping.state,
            shippingPincode: shipping.pincode,
            userId: user.id,
            items: {
              create: lines.map((line) => ({
                productId: line.productId,
                productName: line.name,
                unit: line.unit,
                imageUrl: line.imageUrl,
                unitPrice: toMoney(line.unitPaise),
                quantity: line.quantity,
                lineTotal: toMoney(line.linePaise),
              })),
            },
          },
          select: { id: true },
        });

        return order.id;
      },
      { maxWait: 5000, timeout: 10000 }
    );

    return { status: "success", orderId };
  } catch (error) {
    // Expected business failures (stock, price, availability)
    if (error instanceof OrderError) return error.result;

    // Two identical requests raced: the loser hit the unique key.
    // Its transaction was rolled back, so return the winner's order.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await prisma.order.findUnique({
        where: {
          userId_idempotencyKey: { userId: user.id, idempotencyKey },
        },
        select: { id: true },
      });
      if (existing) return { status: "success", orderId: existing.id };
    }

    console.error("Order placement failed:", error);
    return {
      status: "error",
      message: "We couldn't place your order. Please try again.",
    };
  }
}
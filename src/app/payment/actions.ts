"use server";

import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { toPaise } from "@/lib/money";
import {
  createRazorpayOrder,
  getRazorpayKeyId,
  verifyPaymentSignature,
} from "@/lib/razorpay";

export type StartPaymentResult =
  | {
      status: "ready";
      keyId: string;
      razorpayOrderId: string;
      amount: number;
      currency: "INR";
      prefill: { name: string; email: string; contact: string };
    }
  | { status: "already_paid" }
  | { status: "unavailable"; message: string }
  | { status: "unauthenticated" }
  | { status: "error"; message: string };

export type ConfirmPaymentResult =
  | { status: "success" }
  | { status: "unauthenticated" }
  | { status: "failed"; message: string };

const orderIdSchema = z.number().int().positive().max(2147483647);

/* ---------- Start: create (or reuse) the Razorpay order ---------- */

export async function startPayment(
  orderId: number
): Promise<StartPaymentResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "unauthenticated" };

  const parsedId = orderIdSchema.safeParse(orderId);
  if (!parsedId.success) {
    return { status: "unavailable", message: "Invalid order." };
  }

  try {
    // Ownership is part of the query
    const order = await prisma.order.findFirst({
      where: { id: parsedId.data, userId: user.id },
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        total: true,
        razorpayOrderId: true,
        shippingPhone: true,
      },
    });

    if (!order) {
      return { status: "unavailable", message: "Order not found." };
    }
    if (order.paymentStatus === "PAID") return { status: "already_paid" };
    if (order.status !== "PENDING") {
      return {
        status: "unavailable",
        message: "This order can no longer be paid.",
      };
    }

    // The amount always comes from OUR database, never from the browser
    const amountPaise = toPaise(Number(order.total));
    if (amountPaise < 100) {
      return {
        status: "unavailable",
        message: "Orders below ₹1.00 can't be paid online.",
      };
    }

    let razorpayOrderId = order.razorpayOrderId;

    if (!razorpayOrderId) {
      const created = await createRazorpayOrder({
        amountPaise,
        receipt: `desimart_${order.id}`,
        notes: { orderId: String(order.id) },
      });

      // Only the first writer wins; a concurrent request keeps the existing id
      const saved = await prisma.order.updateMany({
        where: { id: order.id, razorpayOrderId: null },
        data: { razorpayOrderId: created.id },
      });

      if (saved.count === 1) {
        razorpayOrderId = created.id;
      } else {
        const fresh = await prisma.order.findUnique({
          where: { id: order.id },
          select: { razorpayOrderId: true },
        });
        razorpayOrderId = fresh?.razorpayOrderId ?? null;
      }
    }

    if (!razorpayOrderId) throw new Error("No Razorpay order id available.");

    return {
      status: "ready",
      keyId: getRazorpayKeyId(),
      razorpayOrderId,
      amount: amountPaise,
      currency: "INR",
      prefill: {
        name: user.name,
        email: user.email,
        contact: order.shippingPhone,
      },
    };
  } catch (error) {
    console.error("Starting payment failed:", error);
    return {
      status: "error",
      message: "Could not start the payment. Please try again.",
    };
  }
}

/* ---------- Confirm: verify the signature, then mark PAID ---------- */

const confirmSchema = z.object({
  orderId: orderIdSchema,
  razorpayOrderId: z.string().regex(/^order_[A-Za-z0-9]+$/).max(60),
  razorpayPaymentId: z.string().regex(/^pay_[A-Za-z0-9]+$/).max(60),
  razorpaySignature: z.string().regex(/^[a-f0-9]{64}$/),
});

export async function confirmPayment(input: {
  orderId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<ConfirmPaymentResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "unauthenticated" };

  const parsed = confirmSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "failed", message: "Invalid payment details." };
  }

  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
    parsed.data;

  try {
    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: user.id },
      select: { id: true, paymentStatus: true, razorpayOrderId: true },
    });

    if (!order) return { status: "failed", message: "Order not found." };

    // Already confirmed (for example by a retry): nothing more to do
    if (order.paymentStatus === "PAID") return { status: "success" };

    // The payment must belong to the Razorpay order WE stored for this order
    if (!order.razorpayOrderId || order.razorpayOrderId !== razorpayOrderId) {
      return { status: "failed", message: "Payment does not match this order." };
    }

    if (
      !verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)
    ) {
      console.warn(`Invalid payment signature for order ${orderId}`);
      return { status: "failed", message: "Payment could not be verified." };
    }

    // Conditional update: only an unpaid, pending order can become paid
    const updated = await prisma.order.updateMany({
      where: { id: orderId, userId: user.id, status: "PENDING", paymentStatus: "UNPAID" },
      data: {
        paymentStatus: "PAID",
        status: "CONFIRMED",
        razorpayPaymentId,
        paidAt: new Date(),
      },
    });

    if (updated.count === 1) return { status: "success" };

    // Lost a race: maybe another request already marked it paid
    const fresh = await prisma.order.findUnique({
      where: { id: orderId },
      select: { paymentStatus: true },
    });
    if (fresh?.paymentStatus === "PAID") return { status: "success" };

    return {
      status: "failed",
      message:
        "We couldn't confirm your payment yet. If money was deducted, contact support with your order number.",
    };
  } catch (error) {
    // razorpayPaymentId is unique: this payment already settled another order
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { status: "failed", message: "This payment was already used." };
    }

    console.error("Confirming payment failed:", error);
    return {
      status: "failed",
      message:
        "We couldn't confirm your payment yet. If money was deducted, contact support with your order number.",
    };
  }
}
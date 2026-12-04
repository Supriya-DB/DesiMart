import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { toPaise } from "@/lib/money";
import { verifyWebhookSignature } from "@/lib/razorpay";

const HANDLED_EVENTS = new Set(["payment.captured", "order.paid"]);

const baseSchema = z.object({ event: z.string() });

const paymentEventSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: z.string().regex(/^pay_[A-Za-z0-9]+$/).max(60),
        order_id: z.string().regex(/^order_[A-Za-z0-9]+$/).max(60),
        amount: z.number().int(),
        currency: z.string(),
      }),
    }),
  }),
});

const ok = (body: Record<string, unknown> = { received: true }) =>
  NextResponse.json(body, { status: 200 });

export async function POST(request: Request) {
  // 1. Raw body first. Re-serializing parsed JSON can change the bytes
  //    and break the signature, so we sign-check the exact text received.
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  const eventId = request.headers.get("x-razorpay-event-id") ?? "unknown";

  // 2. Authenticate the sender before doing anything else
  let valid = false;
  try {
    valid = verifyWebhookSignature(rawBody, signature);
  } catch (error) {
    console.error("Webhook is not configured:", error);
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  if (!valid) {
    console.warn(`Rejected webhook with invalid signature (event ${eventId})`);
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // 3. Only now parse the body
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // 4. Ignore events we don't use (return 200 so Razorpay doesn't retry)
  const base = baseSchema.safeParse(json);
  if (!base.success || !HANDLED_EVENTS.has(base.data.event)) {
    return ok({ received: true, ignored: true });
  }

  const parsed = paymentEventSchema.safeParse(json);
  if (!parsed.success) {
    console.warn(`Webhook ${eventId}: unexpected payload shape`);
    return ok({ received: true, ignored: true });
  }

  const payment = parsed.data.payload.payment.entity;

  try {
    // 5. Find OUR order through the Razorpay order id we stored earlier
    const order = await prisma.order.findUnique({
      where: { razorpayOrderId: payment.order_id },
      select: { id: true, status: true, paymentStatus: true, total: true },
    });

    if (!order) {
      console.warn(`Webhook ${eventId}: no order for ${payment.order_id}`);
      return ok({ received: true, ignored: true });
    }

    // 6. Already paid (for example by the browser confirmation): nothing to do
    if (order.paymentStatus === "PAID") {
      return ok({ received: true, alreadyPaid: true });
    }

    // 7. The money received must match what we expected
    const expectedPaise = toPaise(Number(order.total));
    if (payment.currency !== "INR" || payment.amount !== expectedPaise) {
      console.error(
        `Webhook ${eventId}: amount mismatch for order ${order.id} ` +
          `(got ${payment.amount} ${payment.currency}, expected ${expectedPaise} INR)`
      );
      return ok({ received: true, mismatch: true });
    }

    // 8. Same conditional update as the browser confirmation
    const updated = await prisma.order.updateMany({
      where: {
        id: order.id,
        status: "PENDING",
        paymentStatus: "UNPAID",
      },
      data: {
        paymentStatus: "PAID",
        status: "CONFIRMED",
        razorpayPaymentId: payment.id,
        paidAt: new Date(),
      },
    });

    if (updated.count === 0) {
      // Paid money for an order that is no longer pending (e.g. cancelled)
      console.error(
        `Webhook ${eventId}: payment ${payment.id} received for order ${order.id} ` +
          `in state ${order.status}/${order.paymentStatus}. Needs manual review or refund.`
      );
    }

    return ok();
  } catch (error) {
    // This payment id already settled an order
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return ok({ received: true, duplicate: true });
    }

    // Unexpected failure: 500 makes Razorpay retry later
    console.error(`Webhook ${eventId} failed:`, error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
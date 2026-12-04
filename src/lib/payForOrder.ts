"use client";

import { confirmPayment, startPayment } from "@/app/payment/actions";

type RazorpaySuccess = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export type PayOutcome =
  | { status: "paid" }
  | { status: "dismissed" }
  | { status: "unauthenticated" }
  | { status: "failed"; message: string };

let scriptPromise: Promise<boolean> | null = null;

// Loaded only when needed (checkout and order pages), never site-wide
export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export async function payForOrder(orderId: number): Promise<PayOutcome> {
  const start = await startPayment(orderId);

  if (start.status === "already_paid") return { status: "paid" };
  if (start.status === "unauthenticated") return { status: "unauthenticated" };
  if (start.status === "unavailable" || start.status === "error") {
    return { status: "failed", message: start.message };
  }

  const loaded = await loadRazorpayScript();
  const Razorpay = window.Razorpay;
  if (!loaded || !Razorpay) {
    return {
      status: "failed",
      message: "Couldn't load the payment window. Check your connection and try again.",
    };
  }

  return new Promise<PayOutcome>((resolve) => {
    let finished = false;
    let handling = false;

    const finish = (outcome: PayOutcome) => {
      if (finished) return;
      finished = true;
      resolve(outcome);
    };

    const checkout = new Razorpay({
      key: start.keyId,
      amount: start.amount,
      currency: start.currency,
      name: "DesiMart",
      description: `Order #${orderId}`,
      order_id: start.razorpayOrderId,
      prefill: start.prefill,
      theme: { color: "#176B45" },

      // Runs only after a successful payment in the popup
      handler: (response) => {
        handling = true;

        confirmPayment({
          orderId,
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        })
          .then((result) => {
            if (result.status === "success") finish({ status: "paid" });
            else if (result.status === "unauthenticated")
              finish({ status: "unauthenticated" });
            else finish({ status: "failed", message: result.message });
          })
          .catch(() =>
            finish({
              status: "failed",
              message:
                "We couldn't confirm your payment yet. If money was deducted, contact support with your order number.",
            })
          );
      },

      // Runs when the user closes the popup without paying
      modal: {
        ondismiss: () => {
          if (!handling) finish({ status: "dismissed" });
        },
      },
    });

    checkout.open();
  });
}
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { loadRazorpayScript, payForOrder } from "@/lib/payForOrder";

export default function PayNowButton({ orderId }: { orderId: number }) {
  const router = useRouter();
  const [isPaying, setIsPaying] = useState(false);
  const [message, setMessage] = useState("");
  const payingRef = useRef(false);

  // Start downloading the Razorpay script early, without blocking the page
  useEffect(() => {
    void loadRazorpayScript();
  }, []);

  async function handleClick() {
    if (payingRef.current) return;
    payingRef.current = true;
    setIsPaying(true);
    setMessage("");

    try {
      const outcome = await payForOrder(orderId);

      if (outcome.status === "paid") {
        router.refresh(); // re-render the server page with the new status
      } else if (outcome.status === "unauthenticated") {
        router.push(`/login?next=${encodeURIComponent(`/orders/${orderId}`)}`);
      } else if (outcome.status === "dismissed") {
        setMessage("Payment was not completed. You can try again.");
      } else {
        setMessage(outcome.message);
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      payingRef.current = false;
      setIsPaying(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPaying}
        className="rounded-lg bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {isPaying ? "Opening payment..." : "Pay now"}
      </button>

      <p aria-live="polite" className="mt-2 min-h-4 text-sm text-red-600">
        {message}
      </p>
    </div>
  );
}
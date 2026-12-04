"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CartNotices from "@/components/CartNotices";
import { calculateTotals } from "@/lib/cart-totals";
import { formatPaise, toPaise } from "@/lib/money";
import { placeOrder } from "@/app/checkout/actions";
import { payForOrder } from "@/lib/payForOrder";
import type { CartItem } from "@/types/cart";

type FormValues = {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

type FieldProps = {
  id: keyof FormValues;
  label: string;
  value: string;
  onChange: (id: keyof FormValues, value: string) => void;
  errors?: string[];
  type?: string;
  autoComplete?: string;
  inputMode?: "text" | "numeric" | "tel";
  maxLength?: number;
  className?: string;
};

function Field({
  id,
  label,
  value,
  onChange,
  errors,
  type = "text",
  autoComplete,
  inputMode,
  maxLength,
  className,
}: FieldProps) {
  const errorId = `${id}-error`;
  const hasError = !!errors && errors.length > 0;

  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(id, e.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        required
        aria-invalid={hasError ? true : undefined}
        aria-describedby={hasError ? errorId : undefined}
        className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-[#176B45] focus:ring-1 focus:ring-[#176B45]"
      />
      {hasError && (
        <ul id={errorId} role="alert" className="mt-1 space-y-0.5 text-xs text-red-600">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

type CheckoutFormProps = {
  defaultName: string;
  items: CartItem[];
  notices: string[];
  backHref: string;
  backLabel: string;
  // Cart checkout uses this to empty the cart once the order exists
  onOrderCreated?: () => void;
};

export default function CheckoutForm({
  defaultName,
  items,
  notices,
  backHref,
  backLabel,
  onOrderCreated,
}: CheckoutFormProps) {
  const router = useRouter();

  const [values, setValues] = useState<FormValues>({
    name: defaultName,
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});
  const [formError, setFormError] = useState("");
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null);

  const submittingRef = useRef(false);
  const keyRef = useRef<string | null>(null);

  const { subtotal, savings, deliveryCharges, total } = calculateTotals(items);

  function updateField(id: keyof FormValues, value: string) {
    setValues((previous) => ({ ...previous, [id]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;
    submittingRef.current = true;

    setIsSubmitting(true);
    setFormError("");
    setFieldErrors({});
    setNeedsRefresh(false);

    if (!keyRef.current) keyRef.current = crypto.randomUUID();

    try {
      const result = await placeOrder({
        idempotencyKey: keyRef.current,
        expectedTotal: total,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shipping: values,
      });

      switch (result.status) {
        case "success": {
          keyRef.current = null;
          setPlacedOrderId(result.orderId);
          onOrderCreated?.();

          // The order exists now. Whatever happens with payment,
          // the user always lands on the order page.
          try {
            await payForOrder(result.orderId);
          } catch {
            // The order page shows the real status and a Pay now button
          }

          router.replace(`/orders/${result.orderId}`);
          break;
        }

        case "unauthenticated":
          router.push("/login?next=/checkout");
          break;

        case "invalid":
          keyRef.current = null;
          setFieldErrors(result.fieldErrors ?? {});
          setFormError(result.message);
          break;

        case "changed":
          keyRef.current = null;
          setFormError(result.message);
          setNeedsRefresh(true);
          break;

        case "error":
          setFormError(result.message);
          break;
      }
    } catch {
      setFormError(
        "Network problem. Please check your connection and try again."
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (placedOrderId !== null) {
    return (
      <div role="status" className="rounded-xl border bg-white p-10 text-center">
        <p className="text-lg font-semibold text-[#176B45]">
          Order #{placedOrderId} created
        </p>
        <p className="mt-2 text-sm text-gray-600">
          Complete the payment in the payment window. If you close it, you can
          pay from your order page.
        </p>
      </div>
    );
  }

  return (
    <div>
      <CartNotices notices={notices} />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <fieldset
            disabled={isSubmitting}
            className="rounded-xl border bg-white p-5"
          >
            <legend className="px-1 text-lg font-semibold">
              Delivery details
            </legend>

            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Full name" value={values.name}
                onChange={updateField} errors={fieldErrors.name} autoComplete="name" />
              <Field id="phone" label="Mobile number" value={values.phone}
                onChange={updateField} errors={fieldErrors.phone}
                type="tel" inputMode="tel" autoComplete="tel" />
              <Field id="address" label="Address" value={values.address}
                onChange={updateField} errors={fieldErrors.address}
                autoComplete="street-address" className="sm:col-span-2" />
              <Field id="city" label="City" value={values.city}
                onChange={updateField} errors={fieldErrors.city}
                autoComplete="address-level2" />
              <Field id="state" label="State" value={values.state}
                onChange={updateField} errors={fieldErrors.state}
                autoComplete="address-level1" />
              <Field id="pincode" label="Pincode" value={values.pincode}
                onChange={updateField} errors={fieldErrors.pincode}
                inputMode="numeric" maxLength={6} autoComplete="postal-code" />
            </div>
          </fieldset>

          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center gap-4 rounded-xl border bg-white p-4"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    {item.quantity} × {formatPaise(toPaise(item.price))}
                    {item.unit ? ` · ${item.unit}` : ""}
                  </p>
                </div>

                <p className="shrink-0 font-bold">
                  {formatPaise(toPaise(item.price) * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <aside className="h-fit rounded-xl border bg-white p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order Summary</h2>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-600">Subtotal</dt>
              <dd>{formatPaise(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-600">Delivery charges</dt>
              <dd>{formatPaise(deliveryCharges)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>You save</dt>
                <dd>{formatPaise(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatPaise(total)}</dd>
            </div>
          </dl>

          {formError && (
            <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              <p>{formError}</p>
              {needsRefresh && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-2 font-semibold underline"
                >
                  Refresh prices and stock
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 w-full rounded-lg bg-[#176B45] px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isSubmitting ? "Placing order..." : "Place Order & Pay"}
          </button>

          <p className="mt-2 text-xs text-gray-500">
            Secure payment by Razorpay (test mode).
          </p>

          <Link
            href={backHref}
            className="mt-4 block text-center text-sm font-medium text-[#176B45] hover:underline"
          >
            {backLabel}
          </Link>
        </aside>
      </form>
    </div>
  );
}
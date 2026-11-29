"use client";

type QuantitySelectorProps = {
  value: number;
  onChange: (value: number) => void;
  max: number;
};

export default function QuantitySelector({
  value,
  onChange,
  max,
}: QuantitySelectorProps) {
  const atMin = value <= 1;
  const atMax = value >= max;

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Quantity</p>

      <div className="inline-flex items-center rounded-lg border bg-white">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={atMin}
          aria-label="Decrease quantity"
          className="h-11 w-11 text-xl hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300"
        >
          −
        </button>

        <span aria-live="polite" className="w-12 text-center font-semibold">
          {value}
        </span>

        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={atMax}
          aria-label="Increase quantity"
          className="h-11 w-11 text-xl hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-300"
        >
          +
        </button>
      </div>

      {atMax && (
        <p className="mt-2 text-xs text-gray-500">
          Maximum available quantity reached.
        </p>
      )}
    </div>
  );
}
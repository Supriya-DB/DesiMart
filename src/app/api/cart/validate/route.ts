import { NextResponse } from "next/server";
import { cartRequestSchema, validateCartLines } from "@/lib/cart-validation";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400, headers: NO_STORE }
    );
  }

  const parsed = cartRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid cart data." },
      { status: 400, headers: NO_STORE }
    );
  }

  try {
    const lines = await validateCartLines(parsed.data.items);
    return NextResponse.json({ lines }, { headers: NO_STORE });
  } catch (error) {
    console.error("Cart validation failed:", error);
    return NextResponse.json(
      { error: "Could not validate cart." },
      { status: 500, headers: NO_STORE }
    );
  }
}
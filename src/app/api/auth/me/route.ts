import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const user = await getCurrentUser();

    return NextResponse.json(
      { user: user ? { name: user.name } : null },
      { headers: NO_STORE }
    );
  } catch (error) {
    console.error("Auth check failed:", error);
    return NextResponse.json(
      { user: null },
      { status: 500, headers: NO_STORE }
    );
  }
}
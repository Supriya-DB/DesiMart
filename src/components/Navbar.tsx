
"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalQuantity, isHydrated } = useCart();
  const cartCount = isHydrated ? totalQuantity : 0;

  return (
    <nav className="bg-[#176B45] text-white shadow-lg px-4 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">

        <Link href="/" className="text-2xl font-bold">
          Desi<span className="text-[#F4A340]">Mart</span>
        </Link>

        <div className="hidden md:flex gap-8 items-center font-medium">
          <Link href="/" className="hover:text-[#F4A340]">Home</Link>
          <Link href="/products" className="hover:text-[#F4A340]">category</Link>
          <Link href="/cart" className="relative hover:text-[#F4A340]">
          Cart
          {cartCount > 0 && (
          <span className="absolute -right-4 -top-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F4A340] px-1 text-xs font-bold text-[#25352D]">
          {cartCount}
          </span>
          )}
          </Link>
          <Link href="/login" className="hover:text-[#F4A340]">Login</Link>
        </div>

        <button
          className="md:hidden text-2xl"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          ☰
        </button>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-4 mt-4 md:hidden font-medium">
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href="/products" onClick={() => setMenuOpen(false)}>category</Link>
          <Link href="/cart" onClick={() => setMenuOpen(false)}>
          Cart{cartCount > 0 ? ` (${cartCount})` : ""}
          </Link>
          <Link href="/login" onClick={() => setMenuOpen(false)}>Login</Link>
        </div>
      )}
    </nav>
  );
}


"use client";

import { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-[#176B45] text-white shadow-lg px-4 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">

        <Link href="/" className="text-2xl font-bold">
          Desi<span className="text-[#F4A340]">Mart</span>
        </Link>

        <div className="hidden md:flex gap-8 items-center font-medium">
          <Link href="/" className="hover:text-[#F4A340]">Home</Link>
          <Link href="/products" className="hover:text-[#F4A340]">Products</Link>
          <Link href="/cart" className="hover:text-[#F4A340]">Cart</Link>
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
          <Link href="/products" onClick={() => setMenuOpen(false)}>Products</Link>
          <Link href="/cart" onClick={() => setMenuOpen(false)}>Cart</Link>
          <Link href="/login" onClick={() => setMenuOpen(false)}>Login</Link>
        </div>
      )}
    </nav>
  );
}

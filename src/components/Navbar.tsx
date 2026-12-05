"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { useAuthUser } from "@/lib/useAuthUser";
import { logoutUser } from "@/app/login/actions";

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const homeIcon = (
  <Icon>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
    <path d="M10 21v-6h4v6" />
  </Icon>
);

const categoriesIcon = (
  <Icon>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </Icon>
);

const ordersIcon = (
  <Icon>
    <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
    <path d="m3 8 9 5 9-5" />
    <path d="M12 13v8" />
  </Icon>
);

const cartIcon = (
  <Icon>
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
    <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6" />
  </Icon>
);

const loginIcon = (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
);

const logoutIcon = (
  <Icon>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5" />
    <path d="M21 12H9" />
  </Icon>
);

// Phones: icon above a tiny label. Laptops: plain text link, as before.
const itemClass =
  "relative flex min-h-11 min-w-10 flex-col items-center justify-center gap-0.5 px-1 text-[10px] leading-none hover:text-[#F4A340] md:min-h-0 md:min-w-0 md:flex-row md:gap-0 md:px-0 md:text-base md:font-medium";

export default function Navbar() {
  const { totalQuantity, isHydrated } = useCart();
  const { user, isLoading, clearUser } = useAuthUser();

  const cartCount = isHydrated ? totalQuantity : 0;
  const firstName = user?.name.split(" ")[0] ?? "";

  async function handleLogout() {
    clearUser();
    await logoutUser();
  }

  return (
    <nav
      aria-label="Main"
      className="bg-[#176B45] px-3 py-2 text-white shadow-lg md:px-4 md:py-4"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1">
        <Link href="/" className="shrink-0 text-xl font-bold md:text-2xl">
          Desi<span className="text-[#F4A340]">Mart</span>
        </Link>

        <div className="flex items-center md:gap-8">
          <Link href="/" className={itemClass}>
            <span className="md:hidden">{homeIcon}</span>
            <span>Home</span>
          </Link>

          <Link href="/products" className={itemClass}>
            <span className="md:hidden">{categoriesIcon}</span>
            <span>Categories</span>
          </Link>

          <Link href="/orders" className={itemClass}>
            <span className="md:hidden">{ordersIcon}</span>
            <span>Orders</span>
          </Link>

          <Link href="/cart" className={itemClass}>
            <span className="md:hidden">{cartIcon}</span>
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F4A340] px-1 text-[10px] font-bold text-[#25352D] md:-right-4 md:-top-3 md:h-5 md:min-w-5 md:text-xs">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Fixed width on laptops so the links never shift when auth loads */}
          <div className="flex items-center md:w-44 md:justify-end">
            {isLoading ? (
              <span
                aria-hidden="true"
                className="h-11 w-10 animate-pulse rounded bg-white/20 md:h-5 md:w-20"
              />
            ) : user ? (
              <div className="flex items-center md:gap-3">
                <span className="hidden max-w-[6.5rem] truncate text-sm md:inline">
                  Hi, {firstName}
                </span>
                <form action={handleLogout}>
                  <button type="submit" className={itemClass}>
                    <span className="md:hidden">{logoutIcon}</span>
                    <span>Logout</span>
                  </button>
                </form>
              </div>
            ) : (
              <Link href="/login" className={itemClass}>
                <span className="md:hidden">{loginIcon}</span>
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
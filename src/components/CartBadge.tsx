"use client";

import { useCart } from "@/lib/cart-context";

export function CartBadge() {
  const { itemCount, openCart } = useCart();

  return (
    <button
      type="button"
      onClick={openCart}
      className="relative flex h-10 w-10 items-center justify-center rounded-lg text-[#473d31] transition hover:bg-[#faf3ee] hover:text-[#c97e74]"
      aria-label="Abrir carrito"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 6.75h1.5l1.5 10.5a1.5 1.5 0 0 0 1.5 1.3h8.6a1.5 1.5 0 0 0 1.5-1.3l1.15-7.7H6.6M9 21a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Zm8 0a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
        />
      </svg>
      {itemCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#df9b91] text-xs font-medium text-white">
          {itemCount}
        </span>
      )}
    </button>
  );
}

"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export function CartButton() {
  const { itemCount, openCart } = useCart();

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Abrir la cesta (${itemCount} ${itemCount === 1 ? "artículo" : "artículos"})`}
      className={`pieza pieza-enlace flex items-center justify-center gap-2 text-[15px] font-semibold ${
        itemCount > 0 ? "pieza-cobre" : "pieza-estano"
      }`}
    >
      <ShoppingBag aria-hidden className="size-5" strokeWidth={1.75} />
      <span className="cifra">{itemCount}</span>
    </button>
  );
}

"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

// Bolsa de la cesta, con el número de artículos en una burbuja que late al cambiar.
export function CartButton() {
  const { itemCount, openCart } = useCart();

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Abrir la cesta (${itemCount} ${itemCount === 1 ? "artículo" : "artículos"})`}
      className="relative grid size-8 place-items-center rounded-full transition-opacity hover:opacity-70"
    >
      <ShoppingBag aria-hidden strokeWidth={1.5} className="size-[17px]" />
      {itemCount > 0 && (
        <span
          key={itemCount}
          className="cifra absolute -right-0.5 -top-0.5 animate-[latido_500ms_var(--ease-salida)] grid h-4 min-w-4 place-items-center rounded-full bg-avellana px-1 text-[10px] font-semibold leading-none text-papel"
        >
          {itemCount}
        </span>
      )}
    </button>
  );
}

"use client";

import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/types";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <button
      type="button"
      disabled={product.stock <= 0}
      aria-label={
        product.stock > 0 ? `Añadir ${product.name} al carrito` : "Sin stock"
      }
      onClick={() =>
        addItem({
          productId: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
        })
      }
      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#40382d] text-white transition hover:bg-[#c97e74] disabled:cursor-not-allowed disabled:bg-gray-300"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        className="h-4 w-4"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 6.75h1.5l1.5 10.5a1.5 1.5 0 0 0 1.5 1.3h8.6a1.5 1.5 0 0 0 1.5-1.3l1.15-7.7H6.6M9 21a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Zm8 0a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM9.5 3.5 8 2m6.5 1.5L16 2"
        />
      </svg>
    </button>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { expandCard } from "@/lib/curtain";
import { ArrowUpRight, Check, ShoppingBag } from "lucide-react";
import { lineId, useCart } from "@/lib/cart-context";
import { formatEuros } from "@/lib/format";
import type { CartLinePayload, Product } from "@/lib/types";

// Tarjeta de producto (estructura de la referencia): tarjeta blanca con un
// sombreado suave del color de su categoría y la foto entera en el centro; la gama arriba, el nombre y el precio
// abajo, y un botón redondo para añadir a la cesta sin entrar en la ficha
// (si tiene variantes, lleva a la ficha para elegir).
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { items, addItem, openCart } = useCart();
  const [added, setAdded] = useState(false);
  const category = product.category;
  const href = `/productos/${category.slug}/${product.id}`;

  const inCart = items
    .filter((i) => i.payload.kind === "product" && i.payload.productId === product.id)
    .reduce((sum, i) => sum + i.quantity, 0);
  const soldOut = product.stock === 0;
  const canQuickAdd = !soldOut && product.variants.length === 0 && product.stock - inCart > 0;

  const router = useRouter();
  // Al entrar en la ficha, el fondo de la tarjeta se expande a pantalla completa.
  const expand = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    router.prefetch(href);
    await expandCard(e.currentTarget);
    router.push(href, { scroll: true });
  };

  const quickAdd = () => {
    const payload: CartLinePayload = { kind: "product", productId: product.id, variantId: null };
    addItem({
      id: lineId(payload),
      kind: "product",
      name: product.name,
      imageUrl: product.imageUrl,
      unitPrice: product.price,
      selections: [],
      payload,
    });
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      openCart();
    }, 450);
  };

  return (
    <article data-card className="group relative">
      <Link
        href={href}
        onClick={expand}
        data-card-surface
        style={{ "--tinte": category.color } as React.CSSProperties}
        className="sombra-tinte relative flex aspect-[3/4] flex-col justify-between overflow-hidden bg-white p-3 md:p-4"
      >
        <div className="absolute left-1/2 top-[47%] aspect-[4/5] w-[62%] -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-white">
          {product.imageUrl && (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority={priority}
              sizes="(min-width: 768px) 16vw, 46vw"
              className={`object-cover transition-[scale,filter] duration-[900ms] ease-[var(--ease-salida)] group-hover:scale-[1.06] ${
                soldOut ? "opacity-60 grayscale-[0.6]" : ""
              }`}
            />
          )}
        </div>

        <div className="relative flex flex-wrap gap-1.5 pr-10">
          <span className="pastilla border-cordel/60 bg-white">{category.name}</span>
          {product.isOffer && <span className="pastilla border-tinta bg-tinta text-papel">Oferta</span>}
        </div>

        <div className="relative flex items-end justify-between gap-3">
          <p className="rotulo line-clamp-2 text-[11px] leading-snug md:text-[12px]">{product.name}</p>
          <p className="cifra shrink-0 text-[13px] font-medium">{soldOut ? "Agotado" : formatEuros(product.price)}</p>
        </div>
      </Link>

      {!soldOut &&
        (canQuickAdd ? (
          <button
            type="button"
            onClick={quickAdd}
            aria-label={`Añadir ${product.name} a la cesta`}
            className="circulo absolute right-3 top-3 size-8 bg-crema text-tinta transition-[scale,background-color,color] duration-300 hover:scale-110 hover:bg-tinta hover:text-papel md:right-4 md:top-4"
          >
            {added ? (
              <Check aria-hidden strokeWidth={1.75} className="size-4 animate-[latido_400ms_var(--ease-salida)]" />
            ) : (
              <ShoppingBag aria-hidden strokeWidth={1.5} className="size-3.5" />
            )}
          </button>
        ) : (
          <Link
            href={href}
            aria-label={`Elegir opción de ${product.name}`}
            className="circulo absolute right-3 top-3 size-8 bg-crema text-tinta transition-[scale,rotate] duration-300 hover:rotate-45 hover:scale-110 md:right-4 md:top-4"
          >
            <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-4" />
          </Link>
        ))}
    </article>
  );
}

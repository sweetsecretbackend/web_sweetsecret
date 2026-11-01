import Image from "next/image";
import Link from "next/link";
import { formatEuros } from "@/lib/format";
import type { Product } from "@/lib/types";

// Pieza de producto. Los estados se pintan en la pieza: la oferta es un
// esmalte naranja en la esquina y lo agotado vuelve a bizcocho (sin esmaltar).
export function ProductTile({ product, priority = false }: { product: Product; priority?: boolean }) {
  const soldOut = product.stock === 0;

  return (
    <Link
      href={`/productos/${product.category}/${product.id}`}
      className={`pieza pieza-enlace grid grid-rows-[auto_1fr] ${soldOut ? "pieza-bizcocho" : "pieza-estano"}`}
    >
      <div className="relative aspect-square overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={`foto-pieza object-cover ${soldOut ? "opacity-60 grayscale-[40%]" : ""}`}
          />
        ) : (
          <div aria-hidden className={`absolute inset-0 ${soldOut ? "" : "mosaico"}`} />
        )}
        {product.isOffer && !soldOut && (
          <span className="absolute left-0 top-0 rounded-br-[var(--radius-pieza)] bg-naranja px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-estano">
            Oferta
          </span>
        )}
      </div>
      <div className="grid content-start gap-1 p-4 md:p-5">
        {product.tag && <p className="text-[12px] font-semibold text-tinta-suave">{product.tag}</p>}
        <h3 className="text-lg leading-tight md:text-xl">{product.name}</h3>
        <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-[14px] font-semibold">
          <span className="cifra">{formatEuros(product.price)}</span>
          {soldOut ? (
            <span>Agotado</span>
          ) : product.variants.length > 0 ? (
            <span className="font-medium text-tinta-suave">{product.variants.length} opciones</span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}

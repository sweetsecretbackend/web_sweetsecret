"use client";

import { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { lineId, useCart } from "@/lib/cart-context";
import { formatEuros } from "@/lib/format";
import type { CartLinePayload, Product } from "@/lib/types";

export function AddProductToCart({ product }: { product: Product }) {
  const { items, addItem, openCart } = useCart();
  const [variantId, setVariantId] = useState<string | null>(
    product.variants.length === 1 ? product.variants[0].id : null,
  );
  const [quantity, setQuantity] = useState(1);
  const [missingVariant, setMissingVariant] = useState(false);

  const soldOut = product.stock === 0;
  // No dejar añadir más de lo que hay, contando lo que ya está en la cesta.
  const inCart = items
    .filter((i) => i.payload.kind === "product" && i.payload.productId === product.id)
    .reduce((sum, i) => sum + i.quantity, 0);
  const available = Math.max(0, product.stock - inCart);
  const needsVariant = product.variants.length > 0;

  if (soldOut) {
    return (
      <p className="pieza pieza-bizcocho p-6 text-[15px] font-semibold">
        Agotado por ahora. Los productos sueltos solo se venden con stock.
      </p>
    );
  }

  const add = () => {
    if (needsVariant && !variantId) {
      setMissingVariant(true);
      return;
    }
    const payload: CartLinePayload = { kind: "product", productId: product.id, variantId };
    const variant = product.variants.find((v) => v.id === variantId);
    addItem(
      {
        id: lineId(payload),
        kind: "product",
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice: product.price,
        selections: variant ? [{ label: "Opción", value: variant.name }] : [],
        payload,
      },
      Math.min(quantity, available),
    );
    setQuantity(1);
    openCart();
  };

  return (
    <div className="muro">
      {needsVariant && (
        <fieldset className="pieza pieza-estano grid gap-3 p-6">
          <legend className="sr-only">Elige una opción</legend>
          <p aria-hidden className="font-display text-xl">Elige una opción</p>
          <div className="grid grid-cols-2 gap-[6px]">
            {product.variants.map((v) => {
              const selected = v.id === variantId;
              return (
                <label
                  key={v.id}
                  className={`pieza flex min-h-14 cursor-pointer items-center justify-between gap-2 px-4 text-[15px] font-semibold transition-[background-color,color] duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobre ${
                    selected ? "pieza-cobre" : "pieza-bizcocho"
                  }`}
                >
                  <input
                    type="radio"
                    name="variante"
                    value={v.id}
                    checked={selected}
                    onChange={() => {
                      setVariantId(v.id);
                      setMissingVariant(false);
                    }}
                    className="sr-only"
                  />
                  {v.name}
                  {selected && <Check aria-hidden className="size-4 shrink-0" />}
                </label>
              );
            })}
          </div>
          {missingVariant && (
            <p role="alert" className="text-[14px] font-semibold text-naranja">
              Elige una opción para añadirlo a la cesta.
            </p>
          )}
        </fieldset>
      )}

      <div className="muro grid-cols-[auto_1fr]">
        <div className="pieza pieza-estano flex items-center gap-1 px-2" role="group" aria-label="Cantidad">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Quitar uno"
            className="grid size-11 place-items-center rounded-[var(--radius-pieza)] active:scale-[0.96] disabled:opacity-40"
          >
            <Minus aria-hidden className="size-4" />
          </button>
          <span className="cifra w-8 text-center text-lg font-semibold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(available, q + 1))}
            disabled={quantity >= available}
            aria-label="Añadir uno"
            className="grid size-11 place-items-center rounded-[var(--radius-pieza)] active:scale-[0.96] disabled:opacity-40"
          >
            <Plus aria-hidden className="size-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={add}
          disabled={available === 0}
          aria-label={available === 0 ? undefined : `Añadir a la cesta, ${formatEuros(product.price * quantity)}`}
          className="pieza pieza-cobre pieza-enlace flex h-16 items-center justify-between gap-3 px-5 text-[17px] font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {available === 0 ? (
            "Ya tienes todo el stock en la cesta"
          ) : (
            <>
              <span className="sm:hidden">Añadir</span>
              <span className="hidden sm:inline">Añadir a la cesta</span>
            </>
          )}
          {available > 0 && <span className="cifra">{formatEuros(product.price * quantity)}</span>}
        </button>
      </div>

      {product.stock <= 5 && (
        <p className="pieza pieza-estano px-5 py-3 text-[14px] font-medium text-tinta-suave">
          Quedan <span className="cifra">{product.stock}</span>.
        </p>
      )}
    </div>
  );
}

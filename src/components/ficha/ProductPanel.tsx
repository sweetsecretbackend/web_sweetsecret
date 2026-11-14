"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Gift, LockKeyhole, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { ANOTHER_LINE_EVENT, lineId, useCart } from "@/lib/cart-context";
import { AddedNotice } from "@/components/ficha/AddedNotice";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";
import type { CartLinePayload, Product } from "@/lib/types";

type AddState = "idle" | "adding" | "added";

const BENEFITS = [
  { icon: Truck, label: "Envío a toda España" },
  { icon: Gift, label: `Gratis desde ${formatEuros(FREE_SHIPPING_THRESHOLD)}` },
  { icon: LockKeyhole, label: "Pago seguro con tarjeta" },
];

// Panel de compra de la ficha (estructura de la referencia): gama, nombre,
// precio, descripción, opciones, cantidad y "Añadir a la cesta" (con su
// estado "Añadiendo…") y las ventajas. En escritorio crece con la pantalla.
export function ProductPanel({ product }: { product: Product }) {
  const { items, addItem, openCart } = useCart();
  const [variantId, setVariantId] = useState<string | null>(
    product.variants.length === 1 ? product.variants[0].id : null,
  );
  const [quantity, setQuantity] = useState(1);
  const [missingVariant, setMissingVariant] = useState(false);
  const [state, setState] = useState<AddState>("idle");

  const soldOut = product.stock === 0;
  // No dejar añadir más de lo que hay, contando lo que ya está en la cesta.
  const inCart = items
    .filter((i) => i.payload.kind === "product" && i.payload.productId === product.id)
    .reduce((sum, i) => sum + i.quantity, 0);
  const available = Math.max(0, product.stock - inCart);
  const needsVariant = product.variants.length > 0;
  // Con varias opciones, cada una es su propia línea en la cesta: tras añadir
  // se ofrece preparar otro con otra opción.
  const canVary = product.variants.length > 1;
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const fieldset = useRef<HTMLFieldSetElement>(null);

  const startAnother = () => {
    setVariantId(null);
    setMissingVariant(false);
    setLastAdded(null);
    setQuantity(1);
    window.setTimeout(() => fieldset.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };
  const startAnotherRef = useRef(startAnother);
  useEffect(() => {
    startAnotherRef.current = startAnother;
  });
  // Desde la cesta («Otro con otra opción») estando ya en esta ficha.
  useEffect(() => {
    const onAnother = (e: Event) => {
      if ((e as CustomEvent<string | null>).detail === product.id) startAnotherRef.current();
    };
    window.addEventListener(ANOTHER_LINE_EVENT, onAnother);
    return () => window.removeEventListener(ANOTHER_LINE_EVENT, onAnother);
  }, [product.id]);

  const add = () => {
    if (state !== "idle") return;
    if (needsVariant && !variantId) {
      setMissingVariant(true);
      return;
    }
    setState("adding");
    const payload: CartLinePayload = { kind: "product", productId: product.id, variantId };
    const variant = product.variants.find((v) => v.id === variantId);
    // Una pausa breve para que se vea el "Añadiendo…" (la cesta es local).
    window.setTimeout(() => {
      addItem(
        {
          id: lineId(payload),
          kind: "product",
          name: product.name,
          imageUrl: product.imageUrl,
          unitPrice: product.price,
          selections: variant ? [{ label: "Opción", value: variant.name }] : [],
          payload,
          ...(canVary ? { href: `/productos/${product.category.slug}/${product.id}` } : {}),
        },
        Math.min(quantity, available),
      );
      setState("added");
      if (canVary && variant) setLastAdded(variant.name);
      setQuantity(1);
      window.setTimeout(() => {
        openCart();
        setState("idle");
      }, 550);
    }, 650);
  };

  const rise = (i: number) => ({ "data-reveal": "", "data-delay": String(0.35 + i * 0.07) });

  return (
    <div className="grid w-full max-w-[720px] gap-7 md:gap-[clamp(28px,2.3vw,44px)]">
      <div {...rise(0)} className="flex flex-wrap items-center gap-2">
        <Link
          href={`/productos?categoria=${product.category.slug}`}
          className="pastilla gap-1.5 transition-colors hover:bg-tinta hover:text-papel md:h-7 md:px-3 md:text-[11px]"
        >
          <ArrowLeft aria-hidden className="size-3" strokeWidth={1.5} />
          {product.category.name}
        </Link>
        {product.isOffer && <span className="pastilla border-tinta bg-tinta text-papel md:h-7 md:px-3 md:text-[11px]">Oferta</span>}
        {product.tag && <span className="pastilla border-cordel text-tinta-suave md:h-7 md:px-3 md:text-[11px]">{product.tag}</span>}
      </div>

      <div {...rise(1)} className="grid gap-4">
        <h1 className="text-[clamp(36px,3.7vw,68px)] font-medium leading-[1.03] tracking-[-0.025em]">{product.name}</h1>
        <p className="cifra text-[22px] md:text-[clamp(22px,1.65vw,30px)]">{soldOut ? "Agotado" : formatEuros(product.price)}</p>
      </div>

      {product.description && (
        <p {...rise(2)} data-descripcion className="max-w-[60ch] text-[16px] leading-relaxed text-tinta-suave md:text-[clamp(16px,1.15vw,20px)]">
          {product.description}
        </p>
      )}

      {soldOut ? (
        <p {...rise(3)} className="rounded-[var(--radius-tarjeta)] border border-cordel/70 p-5 text-[14px] text-tinta-suave">
          Agotado por ahora. Los productos sueltos solo se venden con stock.
        </p>
      ) : (
        <div {...rise(3)} className="grid gap-6">
          {needsVariant && (
            <fieldset ref={fieldset} className="grid gap-3">
              <legend className="rotulo mb-3 text-[11px] text-tinta-suave md:text-[12px]">Elige una opción</legend>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const selected = v.id === variantId;
                  return (
                    <label
                      key={v.id}
                      className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[12px] font-medium uppercase tracking-[0.04em] md:h-11 md:px-5 md:text-[13px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tinta ${
                        selected ? "border-tinta bg-tinta text-papel" : "border-cordel/80 hover:border-tinta"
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
                          setLastAdded(null);
                        }}
                        className="sr-only"
                      />
                      {selected && <Check aria-hidden className="size-3.5 shrink-0" />}
                      {v.name}
                    </label>
                  );
                })}
              </div>
              {missingVariant && (
                <p role="alert" className="text-[13px] font-medium">
                  Elige una opción para añadirlo a la cesta.
                </p>
              )}
            </fieldset>
          )}

          <div className="flex items-center gap-4">
            <span className="rotulo text-[11px] text-tinta-suave md:text-[12px]">Cant.</span>
            <div role="group" aria-label="Cantidad" className="flex h-10 items-center rounded-full border border-cordel/80 md:h-11 [&>button]:w-10 md:[&>button]:w-11">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Quitar uno"
                className="grid h-full w-9 place-items-center rounded-full transition-colors hover:bg-crema disabled:opacity-35"
              >
                <Minus aria-hidden className="size-3.5" strokeWidth={1.5} />
              </button>
              <span className="cifra w-7 text-center text-[14px]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(available, 1), q + 1))}
                disabled={quantity >= available}
                aria-label="Añadir uno"
                className="grid h-full w-9 place-items-center rounded-full transition-colors hover:bg-crema disabled:opacity-35"
              >
                <Plus aria-hidden className="size-3.5" strokeWidth={1.5} />
              </button>
            </div>
            {product.stock <= 5 && (
              <span className="text-[13px] text-tinta-suave">
                Quedan <span className="cifra">{product.stock}</span>
              </span>
            )}
          </div>

          <div className="grid gap-5">
          <button
            type="button"
            onClick={add}
            disabled={available === 0}
            aria-live="polite"
            className={`pildora pildora-avellana min-h-15 w-full text-[13px] md:min-h-[clamp(64px,4.6vw,80px)] md:text-[clamp(13px,0.95vw,16px)] ${state !== "idle" ? "bg-avellana-oscuro!" : ""}`}
          >
            <span className="pildora-texto">
              {available === 0
                ? "Ya tienes todo el stock en la cesta"
                : state === "adding"
                  ? "Añadiendo…"
                  : state === "added"
                    ? "Añadido"
                    : `Añadir a la cesta · ${formatEuros(product.price * quantity)}`}
            </span>
            <span className="circulo circulo-papel size-11 md:size-[clamp(48px,3.5vw,64px)]">
              {state === "adding" ? (
                <span aria-hidden className="size-4 animate-spin rounded-full border-[1.5px] border-tinta/25 border-t-tinta" />
              ) : state === "added" ? (
                <Check aria-hidden strokeWidth={1.75} className="size-4 animate-[latido_400ms_var(--ease-salida)]" />
              ) : (
                <ShoppingBag aria-hidden strokeWidth={1.5} className="size-4" />
              )}
            </span>
          </button>
          {canVary && (
            <AddedNotice title="Añadido a la cesta" detail={lastAdded} action="Preparar otro con otra opción" onAction={startAnother} />
          )}
          </div>
        </div>
      )}

      <ul {...rise(5)} className="grid grid-cols-3 gap-3 pt-2">
        {BENEFITS.map(({ icon: Icon, label }) => (
          <li key={label} className="grid justify-items-center gap-2 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-crema md:size-12">
              <Icon aria-hidden strokeWidth={1.25} className="size-[18px] md:size-5" />
            </span>
            <span className="text-[12px] leading-tight md:text-[13px]">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

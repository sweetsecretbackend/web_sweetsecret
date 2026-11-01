"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { FREE_SHIPPING_THRESHOLD, getShippingCost } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";

// Cesta global: un panel de piezas que entra desde la derecha.
export function CartDrawer() {
  const { items, total, isDrawerOpen, closeCart, setQuantity, removeItem } = useCart();
  const shipping = getShippingCost(total);
  const missingForFree = FREE_SHIPPING_THRESHOLD - total;

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen, closeCart]);

  return (
    <>
      <div
        aria-hidden
        onClick={closeCart}
        className={`fixed inset-0 z-40 bg-llaga/75 transition-opacity duration-300 ${
          isDrawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Tu cesta"
        inert={!isDrawerOpen}
        className={`muro fixed inset-y-0 right-0 z-50 bg-llaga p-[6px] w-[min(432px,100vw)] grid-rows-[auto_1fr_auto] transition-[translate,opacity] duration-300 ease-[var(--ease-salida)] ${
          isDrawerOpen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
        }`}
      >
        <div className="muro grid-cols-[1fr_64px]">
          <h2 className="pieza pieza-miel flex h-16 items-center px-5 text-2xl">Tu cesta</h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar la cesta"
            className="pieza pieza-estano pieza-enlace flex items-center justify-center"
          >
            <X aria-hidden className="size-6" strokeWidth={1.75} />
          </button>
        </div>

        <ul className="muro content-start overflow-y-auto">
          {items.length === 0 ? (
            <li className="pieza pieza-bizcocho grid min-h-48 place-items-center p-8 text-center">
              <p className="max-w-[24ch] text-[15px] font-medium">
                Tu cesta está vacía. Cada cosa que añadas ocupará una pieza.
              </p>
            </li>
          ) : (
            items.map((item) => (
              <li key={item.id} className="pieza pieza-estano grid gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg leading-tight">{item.name}</p>
                    {item.selections.length > 0 && (
                      <p className="mt-1 text-[13px] text-tinta-suave">
                        {item.selections.map((s) => s.value).join(" · ")}
                      </p>
                    )}
                  </div>
                  <p className="cifra shrink-0 font-semibold">{formatEuros(item.unitPrice * item.quantity)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1" role="group" aria-label={`Cantidad de ${item.name}`}>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity - 1)}
                      aria-label="Quitar uno"
                      className="grid size-9 place-items-center rounded-[var(--radius-pieza)] bg-bizcocho/50 active:scale-[0.96]"
                    >
                      <Minus aria-hidden className="size-4" />
                    </button>
                    <span className="cifra w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity + 1)}
                      aria-label="Añadir uno"
                      className="grid size-9 place-items-center rounded-[var(--radius-pieza)] bg-bizcocho/50 active:scale-[0.96]"
                    >
                      <Plus aria-hidden className="size-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-[13px] font-medium text-tinta-suave underline underline-offset-4"
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>

        <div className="muro">
          <div className="pieza pieza-estano grid gap-1 p-5 text-[15px]">
            <p className="flex justify-between">
              <span>Subtotal</span>
              <span className="cifra font-semibold">{formatEuros(total)}</span>
            </p>
            <p className="flex justify-between text-tinta-suave">
              <span>Envío</span>
              <span className="cifra">{shipping === 0 ? "Gratis" : formatEuros(shipping)}</span>
            </p>
            {total > 0 && missingForFree > 0 && (
              <p className="mt-2 text-[13px] text-tinta-suave">
                Te faltan <span className="cifra">{formatEuros(missingForFree)}</span> para el envío gratis.
              </p>
            )}
          </div>
          {items.length > 0 && (
            <Link
              href="/cart"
              onClick={closeCart}
              className="pieza pieza-cobre pieza-enlace flex h-16 items-center justify-between px-5 text-[17px] font-semibold"
            >
              Finalizar compra
              <span className="cifra">{formatEuros(total + shipping)}</span>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}

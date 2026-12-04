"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, Gift, Minus, Plus, Trash2, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { ANOTHER_LINE_EVENT, lineTargetId, useCart } from "@/lib/cart-context";
import { FREE_SHIPPING_THRESHOLD, getShippingCost } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";
import { lockScroll } from "@/lib/scroll-lock";

// Cesta global (estructura de la referencia): la página se oscurece y el panel
// entra desde la derecha; dentro, la cabecera, cada línea y el pie aparecen
// escalonados. En móvil ocupa toda la pantalla.
export function CartDrawer() {
  const { items, itemCount, total, isDrawerOpen, closeCart, setQuantity, removeItem } = useCart();
  const shipping = getShippingCost(total);
  const missingForFree = FREE_SHIPPING_THRESHOLD - total;
  const closeButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    const unlock = lockScroll();
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [isDrawerOpen, closeCart]);

  // Entrada escalonada del contenido: solo al abrir (al cerrar, todo a la vez).
  const stagger = (i: number) => ({
    transitionDelay: isDrawerOpen ? `${180 + i * 60}ms` : "0ms",
  });
  const rise = `transition-[opacity,translate] duration-700 ease-[var(--ease-salida)] ${
    isDrawerOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
  }`;

  return (
    <>
      <div
        aria-hidden
        onClick={closeCart}
        className={`fixed inset-0 z-50 bg-tinta/45 transition-opacity duration-500 ${
          isDrawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Tu cesta"
        inert={!isDrawerOpen}
        className={`fixed inset-y-0 right-0 z-50 grid w-full grid-rows-[auto_1fr_auto] bg-papel text-tinta transition-transform md:w-[min(480px,36vw)] md:min-w-[420px] ${
          isDrawerOpen
            ? "translate-x-0 duration-700 ease-[var(--ease-salida)]"
            : "translate-x-full duration-500 ease-[cubic-bezier(0.7,0,0.84,0)]"
        }`}
      >
        <div className={`flex items-start justify-between px-5 pb-6 pt-6 md:px-8 md:pt-8 ${rise}`} style={stagger(0)}>
          <h2 className="titular text-[34px] normal-case md:text-[40px]">
            Cesta
            <sup className="cifra ml-1 align-super text-[14px] font-normal">({itemCount})</sup>
          </h2>
          <button
            ref={closeButton}
            type="button"
            onClick={closeCart}
            aria-label="Cerrar la cesta"
            className="-mr-2 -mt-1 grid size-11 place-items-center rounded-full transition-[rotate,background-color] duration-500 ease-[var(--ease-salida)] hover:rotate-90 hover:bg-crema"
          >
            <X aria-hidden className="size-6" strokeWidth={1.25} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className={`grid content-center justify-items-center gap-8 px-5 pb-16 text-center ${rise}`} style={stagger(1)}>
            <p className="titular text-[38px] normal-case leading-[1.05] md:text-[44px]">
              Tu cesta está
              <span className="cursiva block">vacía</span>
            </p>
            <Link href="/productos" onClick={closeCart} className="pildora pildora-tinta w-full max-w-72">
              <span className="pildora-texto">Ver productos</span>
              <span className="circulo circulo-papel">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
          </div>
        ) : (
          <ul data-lenis-prevent className="grid content-start gap-5 overflow-y-auto overscroll-contain px-5 md:px-8">
            {items.map((item, i) => (
              <li key={item.id} className={`grid grid-cols-[72px_1fr_auto] gap-4 ${rise}`} style={stagger(1 + Math.min(i, 5))}>
                <div className="relative size-[72px] overflow-hidden rounded-[10px] bg-crema">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt="" fill sizes="72px" className="object-cover" />
                  ) : (
                    <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-7 text-cordel" />
                  )}
                </div>
                <div className="grid min-w-0 content-start gap-1">
                  <p className="text-[15px] leading-snug">{item.name}</p>
                  {item.selections.length > 0 && (
                    <p className="text-[12px] text-tinta-suave">{item.selections.map((s) => s.value).join(" · ")}</p>
                  )}
                  {item.href && (
                    <Link
                      href={item.href}
                      onClick={(e) => {
                        // Ya en esa ficha: se vacía para elegir de nuevo, sin navegar.
                        if (pathname === item.href) {
                          e.preventDefault();
                          window.dispatchEvent(new CustomEvent(ANOTHER_LINE_EVENT, { detail: lineTargetId(item.payload) }));
                        }
                        closeCart();
                      }}
                      className="flex w-fit items-center gap-1 text-[12px] font-medium underline decoration-tinta/30 underline-offset-[3px] transition-colors hover:decoration-tinta"
                    >
                      <Plus aria-hidden className="size-3" strokeWidth={2} />
                      {item.kind === "box" ? "Otra con otra elección" : item.kind === "custom" ? "Preparar otro regalo" : "Otro con otra opción"}
                    </Link>
                  )}
                  <p className="cifra text-[13px] text-tinta-suave">{formatEuros(item.unitPrice)}</p>
                  <div
                    role="group"
                    aria-label={`Cantidad de ${item.name}`}
                    className="mt-1.5 flex h-8 w-fit items-center rounded-full border border-cordel/70"
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity - 1)}
                      aria-label="Quitar uno"
                      className="grid h-full w-8 place-items-center rounded-full transition-colors hover:bg-crema"
                    >
                      <Minus aria-hidden className="size-3.5" strokeWidth={1.5} />
                    </button>
                    <span className="cifra w-6 text-center text-[13px]">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity + 1)}
                      aria-label="Añadir uno"
                      className="grid h-full w-8 place-items-center rounded-full transition-colors hover:bg-crema"
                    >
                      <Plus aria-hidden className="size-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <div className="grid content-between justify-items-end">
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Quitar ${item.name} de la cesta`}
                    className="-mr-1.5 -mt-1 grid size-8 place-items-center rounded-full text-tinta-suave transition-colors hover:bg-crema hover:text-tinta"
                  >
                    <Trash2 aria-hidden className="size-4" strokeWidth={1.5} />
                  </button>
                  <p className="cifra text-[14px] font-medium">{formatEuros(item.unitPrice * item.quantity)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <div className={`grid gap-4 px-5 pb-6 pt-6 md:px-8 md:pb-8 ${rise}`} style={stagger(3)}>
            <div className="grid gap-1.5 border-t border-cordel/40 pt-5 text-[15px]">
              <p className="flex justify-between text-[17px]">
                <span>Subtotal</span>
                <span className="cifra">{formatEuros(total)}</span>
              </p>
              <p className="flex justify-between text-tinta-suave">
                <span>Envío</span>
                <span className="cifra">{shipping === 0 ? "Gratis" : formatEuros(shipping)}</span>
              </p>
            </div>
            <Link href="/cesta" onClick={closeCart} className="pildora pildora-tinta w-full">
              <span className="pildora-texto">Finalizar compra · <span className="cifra">{formatEuros(total + shipping)}</span></span>
              <span className="circulo circulo-papel">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
            <p className="text-center text-[12px] text-tinta-suave">
              {missingForFree > 0 ? (
                <>
                  Te faltan <span className="cifra">{formatEuros(missingForFree)}</span> para el envío gratis.
                </>
              ) : (
                "Tienes el envío gratis."
              )}
            </p>
          </div>
        )}
      </aside>
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/lib/cart-context";
import { FREE_SHIPPING_THRESHOLD, getShippingCost } from "@/lib/shipping";

export function CartDrawer() {
  const {
    items,
    setQuantity,
    removeItem,
    itemCount,
    total,
    isDrawerOpen,
    closeCart,
  } = useCart();

  const shipping = getShippingCost(total);
  const grandTotal = total + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - total);

  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isDrawerOpen, closeCart]);

  return (
    <>
      <div
        onClick={closeCart}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          isDrawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compra"
        className={`fixed right-0 top-0 z-50 flex h-full w-full flex-col bg-[#fffefa] shadow-[0_8px_30px_rgba(80,60,40,0.15)] transition-transform duration-300 sm:w-[400px] ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#e7dfd8] px-6 py-5">
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#40382d]">
            Tu carrito ({itemCount})
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#7c7168] transition hover:bg-[#faf3ee]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="h-5 w-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-sm text-[#8a7a6a]">Tu carrito está vacío.</p>
            <button
              type="button"
              onClick={closeCart}
              className="rounded-lg border border-[#d9c8bd] bg-white px-5 py-2.5 text-sm text-[#514539] transition hover:bg-[#faf3ee]"
            >
              Seguir comprando
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col divide-y divide-[#e7dfd8] overflow-y-auto px-6">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3.5 py-4">
                  <div className="h-[70px] w-[70px] shrink-0 overflow-hidden rounded-[10px] bg-gradient-to-br from-[#f0e8df] to-[#d9e6d8]">
                    {item.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-[family-name:var(--font-cormorant)] text-base text-[#40382d]">
                      {item.name}
                    </p>
                    {item.selections.length > 0 && (
                      <p className="mt-0.5 text-xs text-[#8a7a6a]">
                        {item.selections.map((s) => s.ingredientName).join(" · ")}
                      </p>
                    )}
                    <p className="mt-1 text-sm font-semibold text-[#8d4f37]">
                      {item.unitPrice.toFixed(2)} €
                    </p>
                    <div className="mt-2 flex w-max items-center gap-3 rounded-lg border border-[#dfd4cb] px-2.5 py-1.5">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity - 1)}
                        className="text-sm text-[#514539]"
                        aria-label="Restar"
                      >
                        −
                      </button>
                      <span className="text-sm font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity + 1)}
                        className="text-sm text-[#514539]"
                        aria-label="Sumar"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Quitar del carrito"
                    className="self-start text-[#a99486]"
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
                        d="M6 7h12M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7m-8 0 .8 12a1 1 0 0 0 1 .9h5.4a1 1 0 0 0 1-.9L17.5 7"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-[#e7dfd8] px-6 py-5">
              <div className="flex flex-col text-[15px]">
                <div className="flex justify-between py-1.5">
                  <span>Subtotal</span>
                  <span className="font-semibold">{total.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span>Envío</span>
                  <span className="font-semibold">
                    {shipping === 0 ? "Gratis" : `${shipping.toFixed(2)} €`}
                  </span>
                </div>
              </div>

              {remainingForFreeShipping > 0 && (
                <p className="my-3 rounded-[10px] bg-[#faece7] px-3.5 py-3 text-sm leading-snug text-[#8c533e]">
                  ♡ Te faltan {remainingForFreeShipping.toFixed(2)} € para el
                  envío gratis
                </p>
              )}

              <div className="my-4 flex items-center justify-between font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#40382d]">
                <span>Total</span>
                <span className="text-[26px] text-[#df9b91]">
                  {grandTotal.toFixed(2)} €
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="flex h-[49px] items-center justify-center rounded-lg bg-[#d99188] text-sm font-semibold text-white transition hover:bg-[#c97e74]"
                >
                  Finalizar compra
                </Link>
                <button
                  type="button"
                  onClick={closeCart}
                  className="flex h-[49px] items-center justify-center rounded-lg border border-[#d9c8bd] bg-white text-sm text-[#514539] transition hover:bg-[#faf3ee]"
                >
                  Seguir comprando
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

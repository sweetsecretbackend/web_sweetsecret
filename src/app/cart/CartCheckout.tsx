"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/lib/cart-context";
import { createCheckoutSession } from "./actions";
import { getShippingCost, FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { AccordionSection } from "@/components/AccordionSection";
import { SPAIN_PROVINCES } from "@/lib/spain-provinces";
import type { ShippingAddress } from "@/lib/types";

const inputClass =
  "w-full rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]";
const labelClass = "flex flex-col gap-1.5 text-sm text-[#514539]";

export function CartCheckout({
  isLoggedIn,
  savedAddress,
}: {
  isLoggedIn: boolean;
  savedAddress: ShippingAddress | null;
}) {
  const { items, setQuantity, removeItem, total } = useCart();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const shipping = getShippingCost(total);
  const grandTotal = total + shipping;

  if (items.length === 0) {
    return (
      <p className="text-[#6b5f52]">
        Tu carrito está vacío.{" "}
        <Link href="/" className="underline">
          Ver catálogo
        </Link>
      </p>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set(
      "lines",
      JSON.stringify(
        items.map((i) => ({
          id: i.id,
          boxTypeId: i.boxTypeId,
          quantity: i.quantity,
          selections: i.selections.map((s) => ({
            slotId: s.slotId,
            ingredientId: s.ingredientId,
          })),
        })),
      ),
    );

    startTransition(async () => {
      const response = await createCheckoutSession(formData);
      // A successful call redirects to Stripe and never returns here.
      if (response && !response.ok) {
        setError(response.message);
      }
    });
  };

  return (
    <div>
      <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
        Tu carrito
      </h1>
      <Breadcrumb />

      <div className="mt-6 flex flex-col gap-8 lg:flex-row">
        <div className="flex flex-1 flex-col gap-5">
          <div className="overflow-x-auto rounded-2xl border border-[#e4dbd3] bg-[#fffefa]">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-[#a99486]">
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">Precio</th>
                  <th className="px-4 py-3 font-medium">Cantidad</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee7df]">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f5ede3]">
                          {item.imageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-[family-name:var(--font-cormorant)] text-base text-[#40382d]">
                            {item.name}
                          </p>
                          {item.selections.length > 0 && (
                            <p className="mt-0.5 text-xs text-[#8a7a6a]">
                              {item.selections.map((s) => s.ingredientName).join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#514539]">
                      {item.unitPrice.toFixed(2)} €
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex w-max items-center gap-3 rounded-lg border border-[#dfd4cb] px-2.5 py-1.5">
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
                    </td>
                    <td className="px-4 py-3 font-medium text-[#40382d]">
                      {(item.unitPrice * item.quantity).toFixed(2)} €
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-sm text-[#b9645a] underline"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <AccordionSection title="1. Dirección de envío" defaultOpen>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Nombre <span className="text-[#d99188]">*</span>
                  <input
                    name="fullName"
                    required
                    defaultValue={savedAddress?.fullName}
                    placeholder="Nombre completo"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Teléfono <span className="text-[#d99188]">*</span>
                  <input
                    name="phone"
                    type="tel"
                    required
                    defaultValue={savedAddress?.phone}
                    placeholder="Ej: 612 345 678"
                    className={inputClass}
                  />
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  Dirección <span className="text-[#d99188]">*</span>
                  <input
                    name="address"
                    required
                    defaultValue={savedAddress?.address}
                    placeholder="Calle, número, piso, puerta..."
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Código postal <span className="text-[#d99188]">*</span>
                  <input
                    name="postalCode"
                    required
                    defaultValue={savedAddress?.postalCode}
                    placeholder="Ej: 28001"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Ciudad <span className="text-[#d99188]">*</span>
                  <input
                    name="city"
                    required
                    defaultValue={savedAddress?.city}
                    placeholder="Ej: Madrid"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Provincia <span className="text-[#d99188]">*</span>
                  <select
                    name="province"
                    required
                    defaultValue={savedAddress?.province ?? ""}
                    className={inputClass}
                  >
                    <option value="" disabled>
                      Selecciona tu provincia
                    </option>
                    {SPAIN_PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  País
                  <select
                    name="country"
                    defaultValue={savedAddress?.country ?? "España"}
                    className={inputClass}
                  >
                    <option value="España">España</option>
                  </select>
                </label>
              </div>

              <label className="mt-4 flex items-center gap-2 text-sm text-[#514539]">
                <input
                  type="checkbox"
                  name="saveAddress"
                  defaultChecked
                  className="h-4 w-4 accent-[#d99188]"
                />
                Guardar esta dirección para futuras compras
              </label>
            </AccordionSection>

            <AccordionSection title="2. Método de envío" defaultOpen>
              <div className="flex items-center gap-4 rounded-xl border border-[#d99188] bg-[#faf3ee] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f0d5c7] text-[#a15a3d]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5h11v9H3v-9Zm11 3h4l3 3v3h-7v-6Z" />
                    <circle cx="7" cy="18" r="1.5" />
                    <circle cx="17.5" cy="18" r="1.5" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-[#40382d]">Envío a domicilio</p>
                  <p className="text-sm text-[#8a7a6a]">
                    Recibe tu pedido en la dirección indicada
                  </p>
                  <p className="text-sm text-[#8a7a6a]">Entrega estimada: 48/72h</p>
                </div>
                <span className="font-semibold text-[#40382d]">
                  {shipping === 0 ? "Gratis" : `${shipping.toFixed(2)} €`}
                </span>
              </div>
            </AccordionSection>

            <AccordionSection title="3. Notas del pedido (opcional)">
              <textarea
                name="notes"
                rows={3}
                maxLength={500}
                placeholder="Instrucciones especiales para tu pedido..."
                className={`${inputClass} resize-none`}
              />
            </AccordionSection>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="mt-2 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/"
                className="text-center text-sm text-[#b9645a] underline sm:text-left"
              >
                ← Volver al catálogo
              </Link>

              {isLoggedIn ? (
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#d99188] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#c97e74] disabled:opacity-50"
                >
                  {isPending ? "Redirigiendo a Stripe..." : "Continuar al pago"}
                </button>
              ) : (
                <Link
                  href="/login"
                  className="rounded-lg bg-[#d99188] px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#c97e74]"
                >
                  Inicia sesión para continuar
                </Link>
              )}
            </div>
          </form>
        </div>

        <aside className="w-full shrink-0 rounded-2xl border border-[#e4dbd3] bg-[#fffefa] p-6 lg:w-80">
          <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#40382d]">
            Resumen del pedido
          </h2>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#eee7df] pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8a7a6a]">Subtotal</span>
              <span className="font-semibold text-[#40382d]">
                {total.toFixed(2)} €
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8a7a6a]">Envío</span>
              <span className="font-semibold text-[#40382d]">
                {shipping === 0 ? "Gratis" : `${shipping.toFixed(2)} €`}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#eee7df] pt-4">
            <span className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#40382d]">
              Total
            </span>
            <div className="text-right">
              <span className="text-xl font-semibold text-[#40382d]">
                {grandTotal.toFixed(2)} €
              </span>
              <p className="text-xs text-[#a99486]">Impuestos incluidos</p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-[#eee7df] pt-4 text-sm text-[#514539]">
            <TrustRow
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5h11v9H3v-9Zm11 3h4l3 3v3h-7v-6Z" />
              }
              title="Envío gratis"
              subtitle={`En pedidos superiores a ${FREE_SHIPPING_THRESHOLD}€`}
            />
            <TrustRow
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75 5 6.5v5.25c0 4.28 2.98 7.87 7 8.75 4.02-.88 7-4.47 7-8.75V6.5L12 3.75Z" />}
              title="Pago 100% seguro"
              subtitle="Tus datos están protegidos"
            />
            <TrustRow
              icon={<path strokeLinecap="round" strokeLinejoin="round" d="M8 10.5h.01M12 10.5h.01M16 10.5h.01M21 12c0 4.556-4.03 8.25-9 8.25a9.76 9.76 0 0 1-3.16-.52L3 21l1.36-4.09A8.15 8.15 0 0 1 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />}
              title="Atención personalizada"
              subtitle="Escríbenos si tienes dudas"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function TrustRow({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="mt-0.5 h-5 w-5 shrink-0 text-[#d99188]">
        {icon}
      </svg>
      <div>
        <p className="font-medium text-[#40382d]">{title}</p>
        <p className="text-xs text-[#8a7a6a]">{subtitle}</p>
      </div>
    </div>
  );
}

function Breadcrumb() {
  const steps = [
    { label: "Carrito", active: false },
    { label: "Envío", active: true },
    { label: "Pago", active: false },
  ];

  return (
    <div className="mt-2 flex items-center gap-2 text-sm">
      {steps.map((step, i) => (
        <span key={step.label} className="flex items-center gap-2">
          {i > 0 && <span className="text-[#c9bcae]">›</span>}
          <span className={step.active ? "font-medium text-[#b9645a]" : "text-[#a99486]"}>
            {step.label}
          </span>
        </span>
      ))}
    </div>
  );
}

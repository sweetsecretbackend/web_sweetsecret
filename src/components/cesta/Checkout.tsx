"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowRight, ChevronDown, Gift, LockKeyhole, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { FREE_SHIPPING_THRESHOLD, getShippingCost } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";
import { SPAIN_PROVINCES } from "@/lib/spain-provinces";
import type { ShippingAddress } from "@/lib/types";
import { createCheckoutSession, resumeCheckout, reviewCart } from "@/app/(tienda)/cesta/actions";
import { FIELD_CLASS, Field, Notice, Submit } from "@/components/cuenta/AuthParts";

// La cesta a pantalla completa (/cesta). Escritorio: las líneas a la izquierda
// sobre crema y, a la derecha, la tarjeta blanca con el envío, el resumen y
// «Pagar» (lleva a Stripe). Móvil: una cosa debajo de otra.
// Mientras se mira, el servidor revisa precio, stock y encargo de cada línea
// (reviewCart) y la cesta se actualiza sola; al pagar se revisa otra vez.
// Pagos: ver src/lib/checkout-attempts.ts (pagos sin pedido, cesta ya
// pagada, «Pagar» repetido). Al volver atrás desde Stripe, la página se
// recarga (el navegador la enseñaría congelada, con «Abriendo el pago…»).

const confirmationUrl = (sessionId: string) => `/cesta/confirmado?session_id=${encodeURIComponent(sessionId)}`;

const noop = () => () => {};

export function Checkout({
  user,
  savedAddress,
  cancelled,
}: {
  user: { email: string } | null;
  savedAddress: ShippingAddress | null;
  cancelled: boolean;
}) {
  const { items, itemCount, total, setQuantity, removeItem, syncLines } = useCart();
  // La cesta vive en el navegador: hasta hidratar no se sabe qué hay.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [problem, setProblem] = useState<string | null>(null);
  const [state, action] = useActionState(createCheckoutSession, null);

  const lines = useMemo(() => items.map((i) => ({ payload: i.payload, quantity: i.quantity })), [items]);
  const linesKey = JSON.stringify(lines);
  const leaving = Boolean(state?.url || state?.paidSessionId);

  // «Pagar» → a Stripe (o, si esta cesta ya estaba pagada, a su confirmación).
  useEffect(() => {
    if (state?.url) window.location.assign(state.url);
    else if (state?.paidSessionId) window.location.assign(confirmationUrl(state.paidSessionId));
  }, [state]);

  // Volver atrás desde Stripe: el navegador puede enseñar la página tal cual
  // la dejó (caché de atrás/adelante). Se recarga para revisarlo todo.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Al abrir la cesta: ¿hay pagos sin pedido? ¿Esta cesta ya está pagada?
  const signedIn = Boolean(user);
  useEffect(() => {
    if (!hydrated || !signedIn || lines.length === 0) return;
    let live = true;
    resumeCheckout(lines)
      .then((r) => {
        if (live && r.paidSessionId) window.location.replace(confirmationUrl(r.paidSessionId));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
    // Solo al abrir la cesta (y al entrar): no en cada cambio de cantidad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, signedIn]);

  useEffect(() => {
    if (!hydrated || lines.length === 0) return;
    let live = true;
    const t = window.setTimeout(async () => {
      const r = await reviewCart(lines).catch(() => null);
      if (!live || !r) return;
      if (!r.ok) return setProblem(r.message);
      setProblem(null);
      syncLines(Object.fromEntries(items.map((item, k) => [item.id, r.lines[k]])));
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
    // linesKey resume `lines` e `items` (precio aparte: syncLines solo escribe si cambia).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, linesKey]);

  const shipping = getShippingCost(total);
  const missing = FREE_SHIPPING_THRESHOLD - total;
  const values = state?.values ?? savedAddress ?? undefined;

  if (!hydrated) return <div className="min-h-[70dvh] bg-crema" />;

  if (items.length === 0) {
    return (
      <div className="grid min-h-[70dvh] flex-1 place-items-center bg-crema px-4 py-20 text-center">
        <div className="grid justify-items-center gap-8">
          {cancelled && <Notice tone="info">Has vuelto sin pagar.</Notice>}
          <h1 className="titular text-[clamp(44px,7vw,96px)]">
            Tu cesta está
            <span className="cursiva block">vacía</span>
          </h1>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/productos" className="pildora pildora-tinta min-w-60">
              <span className="pildora-texto">Ver productos</span>
              <span className="circulo circulo-papel">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
            <Link href="/regalos" className="pildora pildora-papel min-w-60 border border-tinta/80">
              <span className="pildora-texto">Ver regalos</span>
              <span className="circulo circulo-tinta">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-crema">
      <div className="contenedor grid gap-10 pb-20 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(420px,36vw)] md:gap-[5vw] md:pb-28 md:pt-12">
        <section aria-labelledby="cesta-titulo" className="grid content-start gap-8 md:gap-10">
          <header className="grid gap-5">
            <p className="pastilla justify-self-start">
              {itemCount} {itemCount === 1 ? "artículo" : "artículos"}
            </p>
            <h1 id="cesta-titulo" className="titular text-[clamp(48px,6.4vw,112px)]">
              Tu <span className="cursiva">cesta</span>
            </h1>
          </header>

          {cancelled && <Notice tone="info">Has vuelto sin pagar: tu cesta sigue aquí, tal cual.</Notice>}

          <ul className="grid border-t border-tinta/15">
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[76px_minmax(0,1fr)_auto] gap-x-4 gap-y-3 border-b border-tinta/15 py-5 md:grid-cols-[112px_minmax(0,1fr)_auto] md:gap-x-6 md:py-6">
                <div className="relative row-span-2 aspect-square overflow-hidden bg-white">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt="" fill sizes="(min-width: 768px) 112px, 76px" className="object-cover" />
                  ) : (
                    <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-8 text-cordel" />
                  )}
                </div>
                <div className="grid min-w-0 content-start gap-1">
                  <p className="text-[16px] font-medium leading-snug md:text-[18px]">{item.name}</p>
                  {item.selections.length > 0 && (
                    <p className="text-[13px] leading-snug text-tinta-suave md:text-[14px]">{item.selections.map((s) => s.value).join(" · ")}</p>
                  )}
                  {item.backorder && <p className="pastilla mt-1 justify-self-start">Por encargo</p>}
                </div>
                <p className="cifra text-right text-[15px] font-medium md:text-[17px]">{formatEuros(item.unitPrice * item.quantity)}</p>
                <div className="col-span-2 flex items-center justify-between gap-3 self-end md:col-span-2">
                  <div className="flex items-center gap-3">
                    <div role="group" aria-label={`Cantidad de ${item.name}`} className="flex h-9 items-center rounded-full border border-tinta/25 bg-papel/60">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity - 1)}
                        aria-label="Quitar uno"
                        className="grid h-full w-9 place-items-center rounded-full transition-colors hover:bg-white"
                      >
                        <Minus aria-hidden className="size-3.5" strokeWidth={1.5} />
                      </button>
                      <span className="cifra w-6 text-center text-[14px]" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity + 1)}
                        aria-label="Añadir uno"
                        className="grid h-full w-9 place-items-center rounded-full transition-colors hover:bg-white"
                      >
                        <Plus aria-hidden className="size-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                    {item.quantity > 1 && <span className="cifra text-[13px] text-tinta-suave">{formatEuros(item.unitPrice)} c/u</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="flex items-center gap-1.5 rounded-full px-2 py-1.5 text-[13px] text-tinta-suave underline decoration-tinta/25 underline-offset-[3px] transition-colors hover:text-tinta"
                  >
                    <Trash2 aria-hidden className="size-3.5" strokeWidth={1.5} />
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="grid gap-3">
            <p className="text-[14px] text-tinta-suave">
              {missing > 0 ? (
                <>
                  Te faltan <span className="cifra font-medium text-tinta">{formatEuros(missing)}</span> para el envío gratis.
                </>
              ) : (
                "Tienes el envío gratis."
              )}
            </p>
            <div className="h-1 overflow-hidden rounded-full bg-tinta/10">
              <div
                className="h-full origin-left rounded-full bg-avellana transition-[scale] duration-700 ease-[var(--ease-salida)]"
                style={{ scale: `${Math.min(1, total / FREE_SHIPPING_THRESHOLD)} 1` }}
              />
            </div>
          </div>
        </section>

        <aside aria-label="Envío y pago" className="grid content-start gap-8 self-start rounded-[var(--radius-tarjeta)] bg-white px-5 py-8 shadow-[0_30px_70px_-50px_rgb(60_40_10/0.35)] md:px-10 md:py-11">
          {problem && <Notice tone="error">{problem}</Notice>}

          {user ? (
            <form action={action} className="grid gap-8">
              <input type="hidden" name="lines" value={linesKey} />
              <fieldset className="grid gap-5">
                <legend className="titular mb-5 text-[26px] md:text-[30px]">
                  Datos de <span className="cursiva">envío</span>
                </legend>
                <Field label="Nombre y apellidos" name="fullName" autoComplete="name" defaultValue={values?.fullName} maxLength={120} />
                <Field label="Teléfono" name="phone" type="tel" autoComplete="tel" inputMode="tel" defaultValue={values?.phone} maxLength={30} hint="Por si hay que avisarte con la entrega." />
                <Field label="Dirección" name="address" autoComplete="street-address" defaultValue={values?.address} maxLength={200} hint="Calle, número, piso y puerta." />
                <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3">
                  <Field label="Código postal" name="postalCode" autoComplete="postal-code" inputMode="numeric" pattern="\d{5}" maxLength={5} defaultValue={values?.postalCode} />
                  <Field label="Ciudad" name="city" autoComplete="address-level2" defaultValue={values?.city} maxLength={120} />
                </div>
                <ProvinceSelect defaultValue={values?.province} />
                <NotesField defaultValue={state?.values?.notes} />
                <label className="flex cursor-pointer items-center gap-3 text-[14px]">
                  <input type="checkbox" name="saveAddress" defaultChecked className="size-[18px] accent-tinta" />
                  Guardar estos datos para la próxima vez
                </label>
              </fieldset>

              <Totals total={total} shipping={shipping} />

              <div className="grid gap-4">
                {state?.error && <Notice tone="error">{state.error}</Notice>}
                <Submit pending="Abriendo el pago…" disabled={!!problem || leaving}>
                  {leaving ? (
                    "Abriendo el pago…"
                  ) : (
                    <>
                      Pagar · <span className="cifra">{formatEuros(total + shipping)}</span>
                    </>
                  )}
                </Submit>
                <p className="flex items-start justify-center gap-2 text-center text-[12px] leading-relaxed text-tinta-suave">
                  <LockKeyhole aria-hidden strokeWidth={1.5} className="mt-0.5 size-3.5 flex-none" />
                  <span>
                    Pago seguro con Stripe: tarjeta, Apple Pay o Google Pay. Te mandaremos la confirmación a{" "}
                    <span className="text-tinta">{user.email}</span>.
                  </span>
                </p>
              </div>
            </form>
          ) : (
            <div className="grid gap-8">
              <Totals total={total} shipping={shipping} />
              <div className="grid gap-4">
                <p className="text-[15px] leading-relaxed">
                  Para pagar, entra en tu cuenta o crea una: así te mandamos la confirmación del pedido y te avisamos cuando salga.
                </p>
                <Link href="/login?next=/cesta&aviso=comprar" className="pildora pildora-tinta w-full">
                  <span className="pildora-texto">Entrar y pagar</span>
                  <span className="circulo circulo-papel">
                    <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
                  </span>
                </Link>
                <Link href="/signup?next=/cesta" className="pildora pildora-papel w-full border border-tinta/80">
                  <span className="pildora-texto">Crear cuenta</span>
                  <span className="circulo circulo-tinta">
                    <Plus aria-hidden strokeWidth={1.5} className="size-4" />
                  </span>
                </Link>
                <p className="text-center text-[12px] text-tinta-suave">Tu cesta se queda guardada en este navegador.</p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Totals({ total, shipping }: { total: number; shipping: number }) {
  return (
    <dl className="grid gap-2 border-t border-cordel/50 pt-6 text-[15px]">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd className="cifra">{formatEuros(total)}</dd>
      </div>
      <div className="flex justify-between text-tinta-suave">
        <dt>Envío</dt>
        <dd className="cifra">{shipping === 0 ? "Gratis" : formatEuros(shipping)}</dd>
      </div>
      <div className="mt-2 flex items-baseline justify-between border-t border-cordel/50 pt-4">
        <dt className="titular text-[22px]">Total</dt>
        <dd className="cifra text-[24px] font-medium">{formatEuros(total + shipping)}</dd>
      </div>
      <p className="text-[12px] text-tinta-suave">IVA incluido.</p>
    </dl>
  );
}

function ProvinceSelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <div className="grid gap-2">
      <label htmlFor="cesta-provincia" className="rotulo text-[11px] text-tinta-suave">
        Provincia
      </label>
      <div className="relative">
        <select
          id="cesta-provincia"
          name="province"
          required
          defaultValue={defaultValue ?? ""}
          autoComplete="address-level1"
          className={`${FIELD_CLASS} h-12 appearance-none pr-11`}
        >
          <option value="" disabled>
            Elige la provincia
          </option>
          {SPAIN_PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden strokeWidth={1.5} className="pointer-events-none absolute inset-y-0 right-4 my-auto size-4 text-tinta-suave" />
      </div>
      <p className="text-[12px] text-tinta-suave">Envíos a toda España.</p>
    </div>
  );
}

function NotesField({ defaultValue }: { defaultValue?: string }) {
  return (
    <div className="grid gap-2">
      <label htmlFor="cesta-notas" className="rotulo text-[11px] text-tinta-suave">
        Notas <span className="normal-case tracking-normal">(opcional)</span>
      </label>
      <textarea
        id="cesta-notas"
        name="notes"
        rows={3}
        maxLength={500}
        defaultValue={defaultValue}
        placeholder="Si es un regalo, para quién es, un mensaje para la tarjeta, cuándo lo necesitas…"
        className={`${FIELD_CLASS} resize-y py-3 leading-relaxed placeholder:text-tinta-suave/70`}
      />
    </div>
  );
}

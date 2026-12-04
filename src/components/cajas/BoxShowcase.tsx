"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Gift, LockKeyhole, Minus, Plus, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { ANOTHER_LINE_EVENT, lineId, useCart } from "@/lib/cart-context";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";
import type { BoxComponent, BoxTypeDetail, CartLinePayload } from "@/lib/types";
import type { GiftExtra } from "@/lib/gift";
import { PersonalizeOptions, personalizationTotal, type Personalization } from "@/components/crea/Personalizar";
import { Txt } from "@/components/edit/SiteContent";
import { CurvedArrow } from "@/components/ficha/CurvedArrow";
import { AddedNotice } from "@/components/ficha/AddedNotice";

type AddState = "idle" | "adding" | "added";

const BENEFITS = [
  { icon: Truck, label: "Envío a toda España" },
  { icon: Gift, label: `Gratis desde ${formatEuros(FREE_SHIPPING_THRESHOLD)}` },
  { icon: LockKeyhole, label: "Pago seguro con tarjeta" },
];

// Encargo sin stock: un tope razonable por pedido.
const BACKORDER_MAX = 10;

/** Lo que se ve en la foto grande: la caja o una opción. */
type Shown = { url: string | null; label: string | null };

// Ficha de una caja prediseñada (misma estructura que la de producto): a la
// izquierda la foto grande y, debajo, miniaturas de la caja y de lo elegido;
// a la derecha, el bloque blanco con su contenido. Lo fijo va marcado como
// incluido; cada componente «a elegir» se despliega con sus opciones en
// tarjetas con foto. Al pasar por una opción, la foto grande la enseña; al
// elegirla, se abre el siguiente componente pendiente.
const NO_PERSONAL: Personalization = { dedicationOn: false, dedication: "", photoOn: false, photo: null };

export function BoxShowcase({ box, extras = [], signedIn = false }: { box: BoxTypeDetail; extras?: GiftExtra[]; signedIn?: boolean }) {
  const { items, addItem, openCart } = useCart();
  // Personalización (solo cajas personalizables): dedicatoria, foto, QR.
  const [personal, setPersonal] = useState<Personalization>(NO_PERSONAL);
  const personalTotal = personalizationTotal(extras, personal);
  const unitPrice = (box.price ?? 0) + personalTotal.price;
  const choosable = box.components.filter((c) => c.options.length > 0);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<string | null>(choosable[0]?.id ?? null);
  const [missing, setMissing] = useState<string | null>(null);
  const [hovered, setHovered] = useState<Shown | null>(null);
  const [pinned, setPinned] = useState<Shown | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [state, setState] = useState<AddState>("idle");
  // Lo último que se añadió (sus elecciones), para ofrecer preparar otra distinta.
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});

  // Vacía las elecciones y abre el primer componente a elegir: una caja nueva.
  const startAnother = () => {
    setChoices({});
    setPinned(null);
    setHovered(null);
    setMissing(null);
    setLastAdded(null);
    setQuantity(1);
    setPersonal(NO_PERSONAL);
    const first = choosable[0];
    if (!first) return;
    setOpen(first.id);
    window.setTimeout(() => rowRefs.current[first.id]?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };
  const startAnotherRef = useRef(startAnother);
  useEffect(() => {
    startAnotherRef.current = startAnother;
  });
  // Desde la cesta («Otra con otra elección») estando ya en esta ficha.
  useEffect(() => {
    const onAnother = (e: Event) => {
      if ((e as CustomEvent<string | null>).detail === box.id) startAnotherRef.current();
    };
    window.addEventListener(ANOTHER_LINE_EVENT, onAnother);
    return () => window.removeEventListener(ANOTHER_LINE_EVENT, onAnother);
  }, [box.id]);

  const boxShown: Shown = { url: box.imageUrl, label: null };
  const shown = hovered ?? pinned ?? boxShown;

  const optionOf = (c: BoxComponent) => c.options.find((o) => o.id === choices[c.id]) ?? null;
  const pending = choosable.filter((c) => !choices[c.id]);
  const noPrice = box.price === null;
  const inStock = box.stock > 0;
  const soldOut = !inStock && !box.allowBackorder;
  const inCart = items.filter((i) => i.payload.kind === "box" && i.payload.boxTypeId === box.id).reduce((n, i) => n + i.quantity, 0);
  // Con stock, hasta lo que queda (contando la cesta); por encargo, un tope.
  const available = inStock ? Math.max(0, box.stock - inCart) : box.allowBackorder ? BACKORDER_MAX : 0;

  const choose = (c: BoxComponent, optionId: string) => {
    const option = c.options.find((o) => o.id === optionId)!;
    const next = { ...choices, [c.id]: optionId };
    setChoices(next);
    setMissing(null);
    setLastAdded(null);
    setPinned({ url: option.imageUrl ?? box.imageUrl, label: `${c.name}: ${option.name}` });
    // Siguiente componente sin elegir (o se cierra todo).
    const nextPending = choosable.find((x) => !next[x.id]);
    window.setTimeout(() => setOpen(nextPending?.id ?? null), 260);
  };

  const add = () => {
    if (state !== "idle" || noPrice || available === 0) return;
    if (pending.length) {
      const first = pending[0];
      setOpen(first.id);
      setMissing(first.id);
      rowRefs.current[first.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setState("adding");
    const payload: CartLinePayload = {
      kind: "box",
      boxTypeId: box.id,
      choices: choosable.map((c) => ({ componentId: c.id, optionId: choices[c.id] })),
      ...(personalTotal.withDedication ? { dedication: personal.dedication.trim() } : {}),
      ...(personalTotal.withPhoto ? { photoId: personal.photo!.id } : {}),
    };
    window.setTimeout(() => {
      addItem(
        {
          id: lineId(payload),
          kind: "box",
          name: box.name,
          imageUrl: box.imageUrl,
          unitPrice,
          selections: [
            ...choosable.map((c) => ({ label: c.name, value: optionOf(c)!.name })),
            ...(personalTotal.withDedication ? [{ label: "Dedicatoria", value: personal.dedication.trim() }] : []),
            ...(personalTotal.withPhoto ? [{ label: "Foto", value: "Foto para imprimir" }] : []),
          ],
          payload,
          ...(choosable.length ? { href: `/cajas/${box.slug}` } : {}),
        },
        Math.min(quantity, available),
      );
      setState("added");
      if (choosable.length) setLastAdded(choosable.map((c) => optionOf(c)!.name).join(" · "));
      setQuantity(1);
      window.setTimeout(() => {
        openCart();
        setState("idle");
      }, 550);
    }, 650);
  };

  const thumbs: Shown[] = [boxShown, ...choosable.flatMap((c) => {
    const o = optionOf(c);
    return o?.imageUrl ? [{ url: o.imageUrl, label: `${c.name}: ${o.name}` }] : [];
  })];

  return (
    <section className="relative grid md:min-h-svh md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      {/* Foto grande + miniaturas. En escritorio se queda fija mientras se
          baja por el contenido (así se ve lo que se va eligiendo). */}
      <div className="relative grid min-h-[64svh] place-items-center content-center gap-5 overflow-hidden px-6 pb-12 pt-24 md:sticky md:top-0 md:h-svh md:min-h-0 md:self-start md:pb-10 md:pt-24">
        <div
          data-foto
          data-reveal="fade"
          data-delay="0.35"
          className="sombra-tinte sombra-tinte-alta relative aspect-[4/5] w-[74%] max-w-[460px] overflow-hidden md:w-auto md:h-[min(68svh,62vw)] md:max-w-none"
          style={{ backgroundColor: "var(--tinte)" }}
        >
          {thumbs.concat(hovered && !thumbs.some((t) => t.url === hovered.url) ? [hovered] : []).map((t) => (
            <span
              key={t.url ?? "caja"}
              aria-hidden={t.url !== shown.url}
              className={`absolute inset-0 transition-opacity duration-500 ease-[var(--ease-salida)] ${t.url === shown.url ? "opacity-100" : "opacity-0"}`}
            >
              {t.url ? (
                <Image src={t.url} alt={t.label ?? box.name} fill priority={t === boxShown} sizes="(min-width: 768px) 34vw, 74vw" className="object-cover" />
              ) : (
                <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/4 text-tinta/30" />
              )}
            </span>
          ))}
          {shown.label && (
            <span className="pastilla pastilla-llena absolute bottom-4 left-4 max-w-[calc(100%-2rem)] truncate normal-case tracking-normal">
              {shown.label}
            </span>
          )}
          {box.isOffer && <span className="pastilla absolute left-4 top-4 border-tinta bg-tinta text-papel">Oferta</span>}
        </div>
        {thumbs.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2" aria-label="Fotos">
            {thumbs.map((t) => {
              const on = (pinned ?? boxShown).url === t.url;
              return (
                <button
                  key={t.url ?? "caja"}
                  type="button"
                  onClick={() => setPinned(t.url === box.imageUrl && !t.label ? null : t)}
                  aria-label={t.label ? `Ver ${t.label}` : "Ver la caja"}
                  aria-pressed={on}
                  className={`relative size-14 overflow-hidden border-2 bg-white transition-[border-color,scale] hover:scale-105 ${on ? "border-tinta" : "border-transparent"}`}
                >
                  {t.url && <Image src={t.url} alt="" fill sizes="56px" className="object-cover" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bloque de información: de arriba abajo y hasta el borde derecho. */}
      <div data-panel data-reveal="fade" data-delay="0.2" className="grid content-center bg-white px-5 pb-12 pt-10 md:px-[4.6vw] md:pb-20 md:pt-32">
        <div className="grid w-full max-w-[720px] gap-7 md:gap-[clamp(26px,2.1vw,40px)]">
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/regalos" className="pastilla gap-1.5 transition-colors hover:bg-tinta hover:text-papel md:h-7 md:px-3 md:text-[11px]">
              <ArrowLeft aria-hidden className="size-3" strokeWidth={1.5} />
              Regalos
            </Link>
            {box.occasion && <span className="pastilla border-cordel text-tinta-suave md:h-7 md:px-3 md:text-[11px]">{box.occasion}</span>}
            {box.isOffer && <span className="pastilla border-tinta bg-tinta text-papel md:h-7 md:px-3 md:text-[11px]">Oferta</span>}
          </div>

          <div className="grid gap-3">
            <h1 className="titular text-[clamp(38px,4vw,72px)] leading-[0.95]">{box.name}</h1>
            {box.tagline && <p className="cursiva text-[22px] leading-tight md:text-[clamp(22px,1.8vw,32px)]">{box.tagline}</p>}
            <p className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="cifra text-[22px] md:text-[clamp(22px,1.65vw,30px)]">{noPrice ? "Precio próximamente" : formatEuros(box.price!)}</span>
              <span className="text-[14px] text-tinta-suave">
                {inStock ? (box.stock <= 3 ? `Quedan ${box.stock}` : "En stock") : box.allowBackorder ? "Se prepara por encargo" : "Agotada"}
                {!noPrice && " · packaging incluido"}
              </span>
            </p>
          </div>

          {box.description && (
            <p data-descripcion className="max-w-[60ch] whitespace-pre-line text-[16px] leading-relaxed text-tinta-suave md:text-[clamp(16px,1.1vw,19px)]">
              {box.description}
            </p>
          )}

          {box.components.length > 0 && (
            <div className="grid gap-3">
              <p className="rotulo text-[11px] text-tinta-suave md:text-[12px]">
                <Txt k="regalos.contenido" />
              </p>
              <ul className="border-t border-tinta/15">
                {box.components.map((c) => {
                  const fixed = c.options.length === 0;
                  const chosen = optionOf(c);
                  const isOpen = open === c.id;
                  if (fixed)
                    return (
                      <li key={c.id} className="flex items-start gap-3 border-b border-tinta/15 py-3 text-[15px] md:text-[16px]">
                        <Check aria-hidden strokeWidth={1.75} className="mt-1 size-4 shrink-0 text-tinta-suave" />
                        <span>
                          {c.name}
                          {c.description && <span className="block text-[13px] text-tinta-suave">{c.description}</span>}
                        </span>
                      </li>
                    );
                  return (
                    <li
                      key={c.id}
                      ref={(el) => {
                        rowRefs.current[c.id] = el;
                      }}
                      className="border-b border-tinta/15"
                    >
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : c.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center gap-3 py-3 text-left text-[15px] md:text-[16px]"
                      >
                        {chosen ? (
                          <Check aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
                        ) : (
                          <span aria-hidden className={`size-4 shrink-0 rounded-full border ${missing === c.id ? "border-[#8f3a2e]" : "border-tinta/40"}`} />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="font-medium">{c.name}</span>
                          <span className={`ml-2 text-[13px] ${missing === c.id ? "text-[#8f3a2e]" : "text-tinta-suave"}`}>
                            {chosen ? `· ${chosen.name}` : missing === c.id ? "· elige una para continuar" : "· elige una"}
                          </span>
                        </span>
                        <ChevronDown aria-hidden strokeWidth={1.5} className={`size-4 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-salida)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                      >
                        <div className="overflow-hidden" inert={!isOpen}>
                          <div
                            role="radiogroup"
                            aria-label={`Elige ${c.name}`}
                            onMouseLeave={() => setHovered(null)}
                            className="grid grid-cols-2 gap-2.5 pb-4 pt-1 sm:grid-cols-3"
                          >
                            {c.options.map((o) => {
                              const on = choices[c.id] === o.id;
                              const preview: Shown = { url: o.imageUrl ?? box.imageUrl, label: `${c.name}: ${o.name}` };
                              return (
                                <button
                                  key={o.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={on}
                                  onClick={() => choose(c, o.id)}
                                  onMouseEnter={() => o.imageUrl && setHovered(preview)}
                                  onFocus={() => o.imageUrl && setHovered(preview)}
                                  onBlur={() => setHovered(null)}
                                  className={`group relative grid gap-2 border p-2 text-left transition-[border-color,box-shadow] duration-300 ${
                                    on ? "border-tinta shadow-[0_0_0_1px_var(--color-tinta)]" : "border-cordel/60 hover:border-tinta/60"
                                  }`}
                                >
                                  <span className="relative aspect-square overflow-hidden bg-crema">
                                    {o.imageUrl ? (
                                      <Image
                                        src={o.imageUrl}
                                        alt=""
                                        fill
                                        sizes="(min-width: 768px) 12vw, 40vw"
                                        className="object-cover transition-[scale] duration-700 ease-[var(--ease-salida)] group-hover:scale-105"
                                      />
                                    ) : (
                                      <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/3 text-cordel" />
                                    )}
                                    {on && (
                                      <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-tinta text-papel">
                                        <Check aria-hidden strokeWidth={2} className="size-3.5 animate-[latido_400ms_var(--ease-salida)]" />
                                      </span>
                                    )}
                                  </span>
                                  <span className="px-1 pb-1 text-[13px] font-medium leading-snug md:text-[14px]">{o.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {box.personalizationEnabled && (
            <div className="grid gap-3">
              <p className="flex items-center gap-2 text-[14px] text-tinta-suave">
                <Sparkles aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
                <span>
                  <Txt k="regalos.personalizar" />
                </span>
              </p>
              {extras.length > 0 && (
                <PersonalizeOptions
                  extras={extras}
                  value={personal}
                  signedIn={signedIn}
                  next={`/cajas/${box.slug}`}
                  onChange={(patch) => {
                    setPersonal((p) => ({ ...p, ...patch }));
                    setLastAdded(null);
                  }}
                />
              )}
            </div>
          )}

          {noPrice || soldOut ? (
            <p className="rounded-[var(--radius-tarjeta)] border border-cordel/70 p-5 text-[14px] text-tinta-suave">
              {noPrice ? "Esta caja todavía no tiene precio. Muy pronto se podrá pedir." : "Agotada por ahora."}
            </p>
          ) : (
            <div className="grid gap-5">
              <div className="flex items-center gap-4">
                <span className="rotulo text-[11px] text-tinta-suave md:text-[12px]">Cant.</span>
                <div role="group" aria-label="Cantidad" className="flex h-10 items-center rounded-full border border-cordel/80 md:h-11 [&>button]:w-10 md:[&>button]:w-11">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Quitar uno"
                    className="grid h-full place-items-center rounded-full transition-colors hover:bg-crema disabled:opacity-35"
                  >
                    <Minus aria-hidden className="size-3.5" strokeWidth={1.5} />
                  </button>
                  <span className="cifra w-7 text-center text-[14px]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(available, 1), q + 1))}
                    disabled={quantity >= available}
                    aria-label="Añadir uno"
                    className="grid h-full place-items-center rounded-full transition-colors hover:bg-crema disabled:opacity-35"
                  >
                    <Plus aria-hidden className="size-3.5" strokeWidth={1.5} />
                  </button>
                </div>
                {!inStock && <span className="text-[13px] text-tinta-suave">Se prepara al pedirla</span>}
              </div>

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
                        ? "Añadida"
                        : pending.length
                          ? `Elige ${pending.length === 1 ? pending[0].name.toLowerCase() : `${pending.length} cosas`} para añadirla`
                          : `Añadir a la cesta · ${formatEuros(unitPrice * quantity)}`}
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

              {/* Tras añadir: cada caja lleva su propia elección, así que se
                  puede preparar otra del mismo tipo con otras opciones. */}
              {choosable.length > 0 && (
                <AddedNotice title="Añadida a la cesta" detail={lastAdded} action="Preparar otra con otra elección" onAction={startAnother} />
              )}
            </div>
          )}

          <ul className="grid grid-cols-3 gap-3 pt-2">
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
      </div>

      {/* Flecha curva: de la foto al bloque blanco (se mide y se dibuja entre los dos). */}

      <CurvedArrow />
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, Check, Feather, Gift, Info, LoaderCircle, Package, ShoppingBag } from "lucide-react";
import { lineId, useCart } from "@/lib/cart-context";
import { formatEuros } from "@/lib/format";
import { DEDICATION_MAX, type GiftExtra, type GiftPackaging } from "@/lib/gift";
import { PersonalizeOptions, type UploadedPhoto } from "@/components/crea/Personalizar";
import type { CartLinePayload, SelectionLabel } from "@/lib/types";
import { reviewCart } from "@/app/(tienda)/cesta/actions";
import { getLenis } from "@/components/motion/SmoothScroll";

gsap.registerPlugin(useGSAP);

// El constructor de «Crea tu regalo»: un paso por pantalla (una categoría por
// paso, como mucho una pieza de cada; después el packaging y los extras) y,
// abajo, la bandeja: la caja con un hueco por paso que se va llenando, el
// total y los botones. Lo elegido se guarda en sessionStorage (si sale a
// entrar en su cuenta para subir la foto, al volver sigue donde estaba).

export interface GiftProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  variants: { id: string; name: string }[];
}

export interface GiftStepCategory {
  id: string;
  name: string;
  intro: string | null;
  color: string;
  products: GiftProduct[];
}

type Step = { kind: "cat"; cat: GiftStepCategory } | { kind: "pack" } | { kind: "extras" };
type Pick = { productId: string; variantId: string | null };
interface State {
  step: number;
  furthest: number;
  picks: Record<string, Pick>;
  packagingId: string | null;
  dedicationOn: boolean;
  dedication: string;
  photoOn: boolean;
  photo: UploadedPhoto | null;
}

const STORE = "ss-crea-regalo";
const noop = () => () => {};
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function stepLabel(s: Step) {
  return s.kind === "cat" ? s.cat.name : s.kind === "pack" ? "Packaging" : "Hazlo tuyo";
}

// ── Contenedor: el constructor solo existe en el navegador (lee la sesión guardada) ──

export function Constructor(props: { steps: GiftStepCategory[]; packagings: GiftPackaging[]; extras: GiftExtra[]; signedIn: boolean }) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  return (
    <section id="constructor" aria-label="Prepara tu regalo" className="relative flex flex-1 flex-col">
      {props.steps.length === 0 ? (
        <div className="contenedor grid min-h-[50svh] place-items-center py-20 text-center">
          <p className="max-w-[46ch] text-[17px] text-tinta-suave">Aún no hay productos para preparar un regalo. Vuelve pronto, o mira nuestras cajas ya preparadas.</p>
        </div>
      ) : hydrated ? (
        <Builder {...props} />
      ) : (
        <div className="min-h-[calc(100svh-4rem)]" />
      )}
    </section>
  );
}

function Builder({ steps: cats, packagings, extras, signedIn }: { steps: GiftStepCategory[]; packagings: GiftPackaging[]; extras: GiftExtra[]; signedIn: boolean }) {
  const steps = useMemo<Step[]>(
    () => [...cats.map((cat) => ({ kind: "cat" as const, cat })), ...(packagings.length ? [{ kind: "pack" as const }] : []), ...(extras.length ? [{ kind: "extras" as const }] : [])],
    [cats, packagings, extras],
  );
  const extra = (key: GiftExtra["key"]) => extras.find((e) => e.key === key);

  const [state, setState] = useState<State>(() => restore(steps, cats, packagings));
  const [done, setDone] = useState<{ total: number; lines: SelectionLabel[]; image: string | null } | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // La bandeja solo aparece cuando el constructor ocupa la pantalla (no
  // tapa la presentación).
  const [trayIn, setTrayIn] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setTrayIn(entry.isIntersecting || entry.boundingClientRect.top < 0), { rootMargin: "0px 0px -45% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { addItem } = useCart();

  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const direction = useRef(1);
  const busy = useRef(false);

  const current = steps[state.step];
  const product = (id: string) => cats.flatMap((c) => c.products).find((p) => p.id === id);
  const packaging = packagings.find((p) => p.id === state.packagingId) ?? packagings[0] ?? null;

  // Lo elegido, en orden, y el total.
  const chosen = cats.flatMap((c) => {
    const pick = state.picks[c.id];
    const p = pick && product(pick.productId);
    if (!p) return [];
    const variant = p.variants.find((v) => v.id === pick.variantId);
    return [{ cat: c, product: p, variant }];
  });
  const dedication = state.dedicationOn ? state.dedication.trim() : "";
  const withDedication = !!dedication && !!extra("dedicatoria")?.enabled;
  const withPhoto = state.photoOn && !!state.photo && !!extra("foto")?.enabled;
  const total =
    chosen.reduce((s, c) => s + c.product.price, 0) +
    (packaging?.price ?? 0) +
    (withDedication ? extra("dedicatoria")!.price : 0) +
    (withPhoto ? extra("foto")!.price : 0);

  useEffect(() => {
    try {
      const { photo, ...rest } = state;
      sessionStorage.setItem(STORE, JSON.stringify({ ...rest, photo: photo && { ...photo, preview: undefined } }));
    } catch {}
  }, [state]);

  // ── Movimiento ──

  // Entrada de cada paso: el número sube, el titular sale de su máscara y las
  // tarjetas llegan desde el lado hacia el que se avanza.
  useGSAP(
    () => {
      if (reduced() || !panel.current) return;
      const d = direction.current;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-num]", { yPercent: 100, opacity: 0, duration: 1 })
        .from("[data-line]", { yPercent: 110, duration: 1, stagger: 0.08 }, 0.05)
        .from("[data-fade]", { y: 18, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.2)
        .from("[data-pieza]", { x: 90 * d, rotate: 3 * d, opacity: 0, duration: 1, stagger: 0.07 }, 0.1);
    },
    { scope: panel, dependencies: [state.step, !!done], revertOnUpdate: true },
  );

  const scrollToTop = () => {
    const el = root.current;
    if (!el || el.getBoundingClientRect().top >= -10) return;
    const lenis = getLenis();
    const offset = -(document.querySelector("header")?.getBoundingClientRect().height ?? 64);
    if (lenis) lenis.scrollTo(el, { offset, duration: 0.9 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
  };

  const go = (to: number) => {
    if (to === state.step || to < 0 || to >= steps.length || busy.current) return;
    setError(null);
    const commit = () => {
      direction.current = to > state.step ? 1 : -1;
      setState((s) => ({ ...s, step: to, furthest: Math.max(s.furthest, to) }));
      busy.current = false;
      scrollToTop();
    };
    if (reduced() || !panel.current) return commit();
    busy.current = true;
    const d = to > state.step ? 1 : -1;
    gsap.to(panel.current.querySelectorAll("[data-out]"), { x: -60 * d, opacity: 0, duration: 0.32, ease: "power2.in", stagger: 0.025, onComplete: commit });
  };

  /** Una copia de la foto vuela desde la tarjeta hasta su hueco de la bandeja. */
  const fly = (from: HTMLElement | null, slot: number) => {
    if (reduced() || !from) return;
    requestAnimationFrame(() => {
      const img = from.querySelector("img");
      const target = root.current?.querySelector<HTMLElement>(`[data-hueco="${slot}"]`);
      if (!img || !target) return;
      const a = img.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const ghost = document.createElement("div");
      Object.assign(ghost.style, {
        position: "fixed",
        left: `${a.left}px`,
        top: `${a.top}px`,
        width: `${a.width}px`,
        height: `${a.height}px`,
        backgroundImage: `url("${img.currentSrc || img.src}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        borderRadius: "4px",
        zIndex: "60",
        pointerEvents: "none",
        boxShadow: "0 20px 40px -18px rgb(30 20 10 / 0.5)",
      });
      document.body.appendChild(ghost);
      const landing = target.querySelector("[data-hueco-img]");
      if (landing) gsap.set(landing, { opacity: 0 });
      const tl = gsap.timeline({
        onComplete: () => {
          ghost.remove();
          if (landing) gsap.to(landing, { opacity: 1, duration: 0.15 });
          gsap.fromTo(target, { scale: 0.7 }, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.45)" });
        },
      });
      tl.to(ghost, { left: b.left, width: b.width, height: b.height, borderRadius: "50%", duration: 0.85, ease: "power3.inOut" }, 0).to(
        ghost,
        { top: b.top, duration: 0.85, ease: "back.in(1.2)" },
        0,
      );
    });
  };

  // ── Elegir ──

  const pickProduct = (cat: GiftStepCategory, p: GiftProduct, card: HTMLElement | null) => {
    const already = state.picks[cat.id]?.productId === p.id;
    setState((s) => {
      const picks = { ...s.picks };
      if (already) delete picks[cat.id];
      else picks[cat.id] = { productId: p.id, variantId: p.variants[0]?.id ?? null };
      return { ...s, picks };
    });
    if (!already) fly(card, cats.indexOf(cat));
  };

  const setVariant = (cat: GiftStepCategory, variantId: string) =>
    setState((s) => ({ ...s, picks: { ...s.picks, [cat.id]: { ...s.picks[cat.id], variantId } } }));

  const pickPackaging = (id: string, card: HTMLElement | null) => {
    if (state.packagingId === id) return;
    setState((s) => ({ ...s, packagingId: id }));
    fly(card, cats.length);
  };

  // ── Añadir a la cesta ──

  const add = async () => {
    if (chosen.length === 0 || !packaging || adding) return;
    setAdding(true);
    setError(null);
    const payload: CartLinePayload = {
      kind: "custom",
      items: chosen.map((c) => ({ productId: c.product.id, variantId: c.variant?.id ?? null })),
      presentationId: packaging.id,
      ...(withDedication ? { dedication } : {}),
      ...(withPhoto ? { photoId: state.photo!.id } : {}),
    };
    const review = await reviewCart([{ payload, quantity: 1 }]).catch(() => null);
    if (!review || !review.ok) {
      setAdding(false);
      setError(review && !review.ok ? review.message : "No hemos podido comprobar tu regalo. Inténtalo de nuevo.");
      return;
    }
    const selections: SelectionLabel[] = [
      ...chosen.map((c) => ({ label: c.cat.name, value: c.variant ? `${c.product.name} (${c.variant.name})` : c.product.name })),
      { label: "Packaging", value: packaging.name },
      ...(withDedication ? [{ label: "Dedicatoria", value: dedication }] : []),
      ...(withPhoto ? [{ label: "Foto", value: "Foto para imprimir" }] : []),
    ];
    const image = chosen.find((c) => c.product.imageUrl)?.product.imageUrl ?? packaging.imageUrl;
    addItem({ id: lineId(payload), kind: "custom", name: "Tu regalo personalizado", imageUrl: image, unitPrice: review.lines[0].unitPrice, selections, payload, href: "/regalos/crea/preparar" });

    // La caja de la bandeja vuela a la cesta de la cabecera.
    const bag = document.querySelector<HTMLElement>('header [aria-label^="Abrir la cesta"]');
    const tray = root.current?.querySelector<HTMLElement>("[data-huecos]");
    const finish = () => {
      try {
        sessionStorage.removeItem(STORE);
      } catch {}
      direction.current = 1;
      setDone({ total: review.lines[0].unitPrice, lines: selections, image });
      setAdding(false);
      scrollToTop();
    };
    if (reduced() || !bag || !tray) return finish();
    const a = tray.getBoundingClientRect();
    const b = bag.getBoundingClientRect();
    gsap
      .timeline({ onComplete: finish })
      .to(tray.children, { x: (i) => -i * 34, duration: 0.35, ease: "power2.in" })
      .to(tray, { x: b.left - a.left, y: b.top - a.top, scale: 0.2, opacity: 0, duration: 0.7, ease: "power3.in" })
      .to(bag, { scale: 1.35, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" });
  };

  const restart = () => {
    direction.current = -1;
    setDone(null);
    setState(restore(steps, cats, packagings, true));
  };

  // ── Lo que se ve ──

  const isLast = state.step === steps.length - 1;
  const catStep = current?.kind === "cat" ? current.cat : null;
  const catHasStock = catStep?.products.some((p) => p.stock > 0) ?? true;
  const nextLabel = (() => {
    if (catStep && !state.picks[catStep.id]) return `Seguir sin ${catStep.name.toLowerCase()}`;
    if (isLast) return "Añadir a la cesta";
    return `Siguiente: ${stepLabel(steps[state.step + 1]).toLowerCase()}`;
  })();
  const stepDone = (s: Step) => (s.kind === "cat" ? !!state.picks[s.cat.id] : s.kind === "pack" ? !!packaging : withDedication || withPhoto);

  if (done) return <Done root={root} panel={panel} done={done} onRestart={restart} />;

  return (
    <div ref={root} className="relative flex min-h-[calc(100svh-4rem)] flex-col md:min-h-[calc(100svh-5rem)]">
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-full" />
      {/* Los pasos: se puede volver a cualquiera ya visto */}
      <nav aria-label="Pasos del regalo" className="contenedor flex gap-5 overflow-x-auto pt-6 [scrollbar-width:none] md:gap-8 md:pt-9">
        {steps.map((s, i) => {
          const active = i === state.step;
          const reachable = i <= state.furthest;
          return (
            <button
              key={i}
              type="button"
              disabled={!reachable}
              onClick={() => go(i)}
              aria-current={active ? "step" : undefined}
              className={`group/paso flex shrink-0 items-center gap-2 whitespace-nowrap py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors md:text-[12px] ${
                active ? "text-tinta" : reachable ? "text-tinta/70 hover:text-tinta" : "text-tinta/35"
              }`}
            >
              {stepDone(s) && !active && (s.kind === "cat" || i < state.furthest) ? <Check aria-hidden strokeWidth={2} className="size-3.5" /> : null}
              {stepLabel(s)}
              <span aria-hidden className={`h-px bg-tinta transition-[width] duration-500 ease-[var(--ease-salida)] ${active ? "w-6" : "w-0"}`} />
            </button>
          );
        })}
      </nav>

      <div ref={panel} key={state.step} className="contenedor grid flex-1 content-center gap-8 pb-10 pt-6 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] md:items-center md:gap-[5vw] md:pb-14">
        <StepIntro step={current} index={state.step} />

        <div data-out className="min-w-0">
          {catStep && (
            <>
              {!catHasStock && (
                <p data-fade className="mb-5 flex items-start gap-3 rounded-[12px] bg-white/75 px-4 py-3.5 text-[14.5px] leading-snug">
                  <Info aria-hidden strokeWidth={1.5} className="mt-0.5 size-[18px] shrink-0" />
                  <span>
                    <span className="font-medium">Ahora mismo no nos quedan {catStep.name.toLowerCase()}.</span> Puedes seguir sin ellas; tu regalo irá con lo demás que elijas.
                  </span>
                </p>
              )}
              <ul className="-mx-[var(--margen)] grid snap-x snap-mandatory auto-cols-[62%] grid-flow-col gap-4 overflow-x-auto px-[var(--margen)] pb-6 [scrollbar-width:none] sm:auto-cols-[40%] md:mx-0 md:auto-cols-[minmax(200px,1fr)] md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-3 lg:grid-flow-row">
                {catStep.products.map((p) => (
                  <li key={p.id} data-pieza className="snap-start">
                    <ProductChoice
                      product={p}
                      color={catStep.color}
                      selected={state.picks[catStep.id]?.productId === p.id}
                      variantId={state.picks[catStep.id]?.productId === p.id ? state.picks[catStep.id].variantId : null}
                      onPick={(el) => pickProduct(catStep, p, el)}
                      onVariant={(v) => setVariant(catStep, v)}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}

          {current?.kind === "pack" && (
            <ul className="grid gap-4 sm:grid-cols-2 md:gap-5">
              {packagings.map((p) => (
                <li key={p.id} data-pieza>
                  <PackagingChoice packaging={p} selected={packaging?.id === p.id} onPick={(el) => pickPackaging(p.id, el)} />
                </li>
              ))}
            </ul>
          )}

          {current?.kind === "extras" && (
            <>
              {chosen.length === 0 && (
                <p data-fade className="mb-3 flex items-start gap-3 rounded-[12px] bg-white/75 px-4 py-3.5 text-[14.5px]">
                  <Info aria-hidden strokeWidth={1.5} className="mt-0.5 size-[18px] shrink-0" />
                  Tu caja aún está vacía: vuelve a algún paso anterior y elige al menos una pieza.
                </p>
              )}
              <PersonalizeOptions
                extras={extras}
                value={state}
                signedIn={signedIn}
                next="/regalos/crea/preparar"
                onChange={(patch) => setState((s) => ({ ...s, ...patch }))}
                itemAttr="data-pieza"
              />
            </>
          )}
        </div>
      </div>

      {/* La bandeja: la caja que se va llenando, el total y los botones */}
      <div
        aria-hidden={!trayIn || undefined}
        inert={!trayIn || undefined}
        className={`sticky bottom-3 z-20 mx-[max(10px,calc(var(--margen)-6px))] mb-3 transition-[translate,opacity] duration-700 ease-[var(--ease-salida)] md:bottom-5 md:mx-[var(--margen)] md:mb-5 ${
          trayIn ? "translate-y-0 opacity-100" : "translate-y-[130%] opacity-0"
        }`}
      >
        {error && (
          <p role="alert" className="mb-2 animate-[aviso_400ms_var(--ease-salida)] rounded-[12px] bg-delicias px-4 py-2.5 text-[14px] text-[#6e2f26] shadow-[0_10px_30px_-14px_rgb(60_20_10/0.5)]">
            {error}
          </p>
        )}
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-[28px] bg-tinta p-2 pl-4 text-papel shadow-[0_24px_50px_-24px_rgb(30_20_10/0.6)] md:grid-cols-[auto_1fr_auto_auto] md:gap-5 md:rounded-full md:p-3 md:pl-5">
          <ul data-huecos aria-label="Tu caja" className="flex items-center gap-1.5 md:gap-2">
            {cats.map((c, i) => {
              const pick = chosen.find((x) => x.cat.id === c.id);
              return (
                <Hueco key={c.id} slot={i} label={pick ? `${c.name}: ${pick.product.name}` : `${c.name}: vacío`} active={state.step === i} image={pick?.product.imageUrl ?? null}>
                  <Gift aria-hidden strokeWidth={1.3} className="size-4" />
                </Hueco>
              );
            })}
            {packagings.length > 0 && (
              <Hueco slot={cats.length} label={`Packaging: ${packaging?.name ?? "sin elegir"}`} active={current?.kind === "pack"} image={state.furthest >= cats.length ? (packaging?.imageUrl ?? null) : null} filled={state.furthest >= cats.length}>
                <Package aria-hidden strokeWidth={1.3} className="size-4" />
              </Hueco>
            )}
            {extras.length > 0 && (
              <Hueco slot={cats.length + 1} label="Personalización" active={current?.kind === "extras"} image={null} filled={withDedication || withPhoto}>
                <Feather aria-hidden strokeWidth={1.3} className="size-4" />
              </Hueco>
            )}
          </ul>
          <div className="text-right md:text-left">
            <Total value={total} />
            <p className="hidden text-[12.5px] text-papel/65 md:block">
              {chosen.length === 0 ? "Tu caja está vacía" : `${chosen.length} ${chosen.length === 1 ? "pieza" : "piezas"}`}
              {packaging ? ` · packaging ${packaging.name.toLowerCase()}` : ""}
            </p>
          </div>
          <div className="col-span-2 flex items-center gap-2 md:col-span-1 md:contents">
            <button
              type="button"
              onClick={() => go(state.step - 1)}
              disabled={state.step === 0}
              aria-label="Paso anterior"
              className="grid size-12 shrink-0 place-items-center rounded-full border border-papel/30 transition-[opacity,background-color] hover:bg-papel/10 disabled:opacity-30"
            >
              <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => (isLast ? void add() : go(state.step + 1))}
              disabled={adding || (isLast && chosen.length === 0)}
              className="pildora pildora-papel h-12 min-w-0 flex-1 md:min-w-[260px]"
            >
              <span className="pildora-texto truncate">{adding ? "Añadiendo…" : nextLabel}</span>
              <span className="circulo circulo-tinta">
                {adding ? (
                  <LoaderCircle aria-hidden className="size-4 animate-spin" />
                ) : isLast ? (
                  <ShoppingBag aria-hidden strokeWidth={1.5} className="size-4" />
                ) : (
                  <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
                )}
              </span>
            </button>
          </div>
        </div>
        {isLast && chosen.length === 0 && <p className="mt-2 text-center text-[13px] text-tinta-suave">Elige al menos una pieza para tu regalo.</p>}
      </div>
    </div>
  );
}

// ── Piezas ──

function StepIntro({ step, index }: { step: Step | undefined; index: number }) {
  if (!step) return null;
  const [top, italic, text] =
    step.kind === "cat"
      ? [
          step.cat.name,
          "elige una",
          `${step.cat.intro ? step.cat.intro.replace(/\*/g, "").trim().replace(/[,;:]$/, ".") + " " : ""}Una pieza para tu regalo, o ninguna: puedes seguir sin ella.`,
        ]
      : step.kind === "pack"
        ? ["Su", "caja", "Todas llevan relleno y lazo. Elige cómo la quieres."]
        : ["Hazlo", "tuyo", "Todo opcional: una cosa, varias o ninguna."];
  return (
    <div data-out className="grid content-center">
      <span aria-hidden className="block overflow-hidden">
        <span data-num className="cifra block font-display text-[clamp(72px,10vw,160px)] italic leading-[0.8] text-tinta/[0.13]">
          {String(index + 1).padStart(2, "0")}
        </span>
      </span>
      <h2 className="titular -mt-[0.28em] text-[clamp(44px,6vw,100px)]">
        <span className="block overflow-hidden pb-[0.06em]">
          <span data-line className="block">
            {top}
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.12em]">
          <span data-line className="cursiva block">
            {italic}
          </span>
        </span>
      </h2>
      <p data-fade className="mt-4 max-w-[38ch] text-[16px] leading-relaxed text-tinta-suave md:mt-6 md:text-[17px]">
        {text}
      </p>
    </div>
  );
}

function Hueco({ slot, label, active, image, filled, children }: { slot: number; label: string; active: boolean; image: string | null; filled?: boolean; children: React.ReactNode }) {
  const full = !!image || !!filled;
  return (
    <li
      data-hueco={slot}
      aria-label={label}
      className={`relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full transition-[background-color,border-color,color] duration-300 md:size-11 ${
        image ? "bg-papel" : full ? "bg-papel text-tinta" : active ? "border border-papel text-papel" : "border border-dashed border-papel/35 text-papel/45"
      }`}
    >
      {image ? (
        <span data-hueco-img className="absolute inset-0">
          <Image src={image} alt="" fill sizes="44px" className="object-cover" />
        </span>
      ) : (
        children
      )}
    </li>
  );
}

function Total({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (reduced()) {
      node.textContent = formatEuros(value);
      shown.current = value;
      return;
    }
    const obj = { v: shown.current };
    const tween = gsap.to(obj, {
      v: value,
      duration: 0.7,
      ease: "power3.out",
      onUpdate: () => {
        node.textContent = formatEuros(obj.v);
        shown.current = obj.v;
      },
    });
    gsap.fromTo(node, { y: -4 }, { y: 0, duration: 0.5, ease: "back.out(3)" });
    return () => {
      tween.kill();
    };
  }, [value]);
  return (
    <span ref={el} className="cifra block text-[19px] font-medium leading-tight md:text-[21px]">
      {formatEuros(value)}
    </span>
  );
}

function ProductChoice({
  product: p,
  color,
  selected,
  variantId,
  onPick,
  onVariant,
}: {
  product: GiftProduct;
  color: string;
  selected: boolean;
  variantId: string | null;
  onPick: (el: HTMLElement | null) => void;
  onVariant: (id: string) => void;
}) {
  const soldOut = p.stock <= 0;
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <div
      style={{ "--tinte": color } as React.CSSProperties}
      className={`relative grid bg-white transition-[translate,box-shadow,outline-color] duration-500 ease-[var(--ease-salida)] ${
        soldOut ? "bg-white/55" : `sombra-tinte ${selected ? "outline outline-2 -outline-offset-2 outline-tinta" : "hover:-translate-y-1"}`
      }`}
    >
      <button
        ref={ref}
        type="button"
        disabled={soldOut}
        aria-pressed={selected}
        onClick={() => onPick(ref.current)}
        className="grid text-left disabled:cursor-not-allowed"
      >
        <span className="relative block aspect-square overflow-hidden">
          {p.imageUrl ? (
            <Image
              src={p.imageUrl}
              alt=""
              fill
              sizes="(min-width: 768px) 22vw, 60vw"
              className={`object-contain p-[10%] transition-[scale,filter,opacity] duration-700 ease-[var(--ease-salida)] ${soldOut ? "opacity-45 grayscale-[0.6]" : selected ? "scale-[1.04]" : ""}`}
            />
          ) : (
            <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/3 text-cordel" />
          )}
          {soldOut ? (
            <span className="pastilla absolute left-3 top-3 bg-white">Agotado</span>
          ) : (
            <span
              aria-hidden
              className={`absolute right-3 top-3 grid size-8 place-items-center rounded-full border transition-colors duration-300 ${
                selected ? "border-tinta bg-tinta text-papel" : "border-tinta/25 bg-white text-transparent"
              }`}
            >
              <Check key={String(selected)} strokeWidth={2} className={`size-4 ${selected ? "animate-[latido_450ms_var(--ease-salida)]" : ""}`} />
            </span>
          )}
        </span>
        <span className="grid gap-0.5 border-t border-tinta/[0.07] px-4 pb-4 pt-3.5">
          <span className="text-[15px] font-medium leading-snug">{p.name}</span>
          <span className="cifra text-[14px] text-tinta-suave">{soldOut ? "Sin stock ahora mismo" : `+ ${formatEuros(p.price)}`}</span>
        </span>
      </button>
      {selected && p.variants.length > 0 && (
        <div role="radiogroup" aria-label={`Opción de ${p.name}`} className="-mt-1.5 flex animate-[aviso_400ms_var(--ease-salida)] flex-wrap gap-1.5 px-4 pb-4">
          {p.variants.map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={variantId === v.id}
              onClick={() => onVariant(v.id)}
              className={`rounded-full border px-3 py-1 text-[12.5px] transition-colors ${variantId === v.id ? "border-tinta bg-tinta text-papel" : "border-tinta/20 hover:border-tinta/60"}`}
            >
              {v.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PackagingChoice({ packaging: p, selected, onPick }: { packaging: GiftPackaging; selected: boolean; onPick: (el: HTMLElement | null) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onPick(ref.current)}
      className={`grid w-full bg-white text-left shadow-[0_24px_50px_-32px_rgb(60_40_10/0.5)] transition-[translate,outline-color] duration-500 ease-[var(--ease-salida)] ${
        selected ? "outline outline-2 -outline-offset-2 outline-tinta" : "outline outline-1 -outline-offset-1 outline-tinta/10 hover:-translate-y-1"
      }`}
    >
      <span className="relative block aspect-[4/3] overflow-hidden bg-kraft">
        {p.imageUrl ? (
          <Image src={p.imageUrl} alt="" fill sizes="(min-width: 768px) 30vw, 90vw" className={`object-cover transition-[scale] duration-[1200ms] ease-[var(--ease-salida)] ${selected ? "scale-[1.05]" : ""}`} />
        ) : (
          <Package aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/4 text-cordel" />
        )}
        {selected && (
          <span className="pastilla absolute left-3.5 top-3.5 animate-[aviso_400ms_var(--ease-salida)] gap-1.5 border-transparent bg-white">
            <Check aria-hidden strokeWidth={2} className="size-3" /> Elegido
          </span>
        )}
      </span>
      <span className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-5 pb-5 pt-4">
        <span className="text-[18px] font-medium">{p.name}</span>
        <span className="cifra text-[15px]">{p.price ? `+ ${formatEuros(p.price)}` : "Incluido"}</span>
        {p.description && <span className="col-span-2 text-[14px] text-tinta-suave">{p.description}</span>}
      </span>
    </button>
  );
}

function Done({
  root,
  panel,
  done,
  onRestart,
}: {
  root: React.RefObject<HTMLDivElement | null>;
  panel: React.RefObject<HTMLDivElement | null>;
  done: { total: number; lines: SelectionLabel[]; image: string | null };
  onRestart: () => void;
}) {
  return (
    <div ref={root} className="flex min-h-[calc(100svh-4rem)] flex-col md:min-h-[calc(100svh-5rem)]">
      <div ref={panel} className="contenedor grid flex-1 content-center gap-10 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-[5vw]">
        <div className="grid justify-items-start">
          <span aria-hidden data-fade className="mb-6 grid size-14 place-items-center rounded-full bg-tinta text-papel">
            <Check strokeWidth={1.5} className="size-6" />
          </span>
          <h2 className="titular text-[clamp(48px,6.4vw,104px)]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-line className="block">
                En tu
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.12em]">
              <span data-line className="cursiva block">
                cesta
              </span>
            </span>
          </h2>
          <p data-fade className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-tinta-suave">
            Tu regalo ya está en la cesta. Lo preparamos a mano en cuanto hagas el pedido.
          </p>
          <div data-fade className="mt-8 flex w-full flex-wrap gap-3">
            <Link href="/cesta" className="pildora pildora-tinta min-w-60 flex-1 md:flex-none">
              <span className="pildora-texto">Ver la cesta</span>
              <span className="circulo circulo-papel">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
            <button type="button" onClick={onRestart} className="pildora pildora-papel min-w-60 flex-1 border border-tinta/80 md:flex-none">
              <span className="pildora-texto">Preparar otro regalo</span>
              <span className="circulo circulo-tinta">
                <Gift aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </button>
          </div>
        </div>
        <div data-pieza className="grid gap-5 rounded-[var(--radius-tarjeta)] bg-white p-6 shadow-[0_30px_70px_-50px_rgb(60_40_10/0.5)] md:p-9">
          <div className="flex items-center gap-4">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-full bg-crema">
              {done.image && <Image src={done.image} alt="" fill sizes="64px" className="object-cover" />}
            </span>
            <div>
              <p className="font-medium">Tu regalo personalizado</p>
              <p className="cifra text-[15px] text-tinta-suave">{formatEuros(done.total)}</p>
            </div>
          </div>
          <dl className="grid gap-2 border-t border-cordel/40 pt-4 text-[14px]">
            {done.lines.map((l, i) => (
              <div key={i} className="grid grid-cols-[110px_1fr] gap-3">
                <dt className="text-tinta-suave">{l.label}</dt>
                <dd className="whitespace-pre-line">{l.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

// ── Lo guardado ──

function restore(steps: Step[], cats: GiftStepCategory[], packagings: GiftPackaging[], fresh = false): State {
  const empty: State = { step: 0, furthest: 0, picks: {}, packagingId: packagings[0]?.id ?? null, dedicationOn: false, dedication: "", photoOn: false, photo: null };
  if (fresh) return empty;
  try {
    const raw = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as Partial<State> | null;
    if (!raw) return empty;
    // Solo lo que siga existiendo y con stock.
    const picks: Record<string, Pick> = {};
    for (const c of cats) {
      const p = raw.picks?.[c.id];
      const product = p && c.products.find((x) => x.id === p.productId && x.stock > 0);
      if (product) picks[c.id] = { productId: product.id, variantId: product.variants.some((v) => v.id === p.variantId) ? p.variantId : (product.variants[0]?.id ?? null) };
    }
    const last = steps.length - 1;
    return {
      step: Math.min(Math.max(0, Number(raw.step) || 0), last),
      furthest: Math.min(Math.max(0, Number(raw.furthest) || 0), last),
      picks,
      packagingId: packagings.some((p) => p.id === raw.packagingId) ? raw.packagingId! : empty.packagingId,
      dedicationOn: !!raw.dedicationOn,
      dedication: typeof raw.dedication === "string" ? raw.dedication.slice(0, DEDICATION_MAX) : "",
      photoOn: !!raw.photoOn,
      photo: raw.photo && typeof raw.photo.id === "string" ? { ...raw.photo, preview: undefined } : null,
    };
  } catch {
    return empty;
  }
}

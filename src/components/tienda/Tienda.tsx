"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { onSiteReady } from "@/lib/ready";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { getLenis } from "@/components/motion/SmoothScroll";
import { Carousel } from "@/components/site/Carousel";
import { ProductCard } from "./ProductCard";
import { useCardsEntrance } from "./CardsEntrance";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const FADE_MS = 260;

// Cuerpo de la tienda: los filtros a la izquierda (fijos al bajar) y, sin
// filtro, una tanda por categoría con su carrusel; con filtro, el nombre de la
// categoría y sus productos en cuadrícula. Al cambiar de filtro el contenido se
// desvanece, cambia y las tarjetas vuelven a entrar.
export function Tienda({
  categories,
  products,
  initialCategory,
}: {
  categories: Category[];
  products: Product[];
  initialCategory: string | null;
}) {
  const root = useRef<HTMLElement>(null);
  const [category, setCategory] = useState(initialCategory);
  const [leaving, setLeaving] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(true);

  const counts = Object.fromEntries(
    categories.map((c) => [c.slug, products.filter((p) => p.category.slug === c.slug).length]),
  ) as Record<string, number>;

  const choose = (next: string | null) => {
    if (next === category || leaving) return;
    setFiltersOpen(false);
    setLeaving(true);
    window.setTimeout(() => {
      setCategory(next);
      setLeaving(false);
      // La categoría queda en la URL (sin navegar), para compartir o recargar.
      window.history.replaceState(null, "", next ? `/productos?categoria=${next}` : "/productos");
      // Si el principio de la lista quedó por encima de la pantalla, volver a él.
      const top = root.current!.getBoundingClientRect().top;
      if (top < 0) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(root.current!, { offset: -24, duration: 0.9 });
        else root.current!.scrollIntoView({ behavior: "smooth" });
      }
    }, FADE_MS);
  };

  // Entrada de las tarjetas (se rehace con cada filtro) y de los títulos.
  useCardsEntrance(root, [category]);
  useGSAP(
    (_context, contextSafe) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (document.documentElement.classList.contains("ss-editando")) return;
      const setup = contextSafe!(() => {
        // Cada tanda: la frase, luego el nombre y luego las flechas, al entrar en pantalla.
        gsap.utils.toArray<HTMLElement>("[data-tanda-title]", root.current).forEach((title) => {
          const parts = title.children.length ? [...title.children] : [title];
          const arrows = title.closest("[role=region]")?.querySelectorAll("[data-carousel-arrows] > *") ?? [];
          gsap
            .timeline({ scrollTrigger: { trigger: title, start: "top 88%", once: true } })
            .fromTo(parts, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.14, ease: "power4.out" })
            .fromTo(arrows, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.7, stagger: 0.08, ease: "back.out(2)" }, 0.25);
        });
        // Los filtros entran uno detrás de otro desde la izquierda.
        gsap.fromTo(
          gsap.utils.toArray<HTMLElement>("[data-filtro-in]", root.current),
          { opacity: 0, x: -36 },
          {
            opacity: 1,
            x: 0,
            duration: 0.9,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
          },
        );
      });
      return onSiteReady(setup);
    },
    { scope: root, dependencies: [category], revertOnUpdate: true },
  );

  const visible = category ? products.filter((p) => p.category.slug === category) : products;
  const current = categories.find((c) => c.slug === category) ?? null;

  const filterButton = (slug: string | null, label: string, count: number) => {
    const active = slug === category;
    return (
      <button
        type="button"
        onClick={() => choose(slug)}
        aria-pressed={active}
        data-filtro-in
        className={`group flex w-full items-center justify-between py-1.5 text-left text-[14px] uppercase tracking-[0.04em] transition-colors md:py-[0.45vw] md:text-[clamp(14px,1.05vw,20px)] ${
          active ? "font-medium text-tinta" : "text-tinta-suave hover:text-tinta"
        }`}
      >
        <span className="relative">
          {label}
          <span
            className={`absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current transition-transform duration-500 ease-[var(--ease-salida)] ${
              active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
            }`}
          />
        </span>
        <span className="cifra text-[11px] text-tinta-suave md:text-[clamp(11px,0.8vw,15px)]">{count}</span>
      </button>
    );
  };

  const filters = (
    <div className="grid gap-1">
      <div data-filtro-in className="flex items-center justify-between pb-3 md:pb-[1vw] [&_.rotulo]:text-[11px] md:[&_.rotulo]:text-[clamp(11px,0.85vw,16px)]">
        <p className="rotulo text-tinta-suave">Filtros</p>
        {category && (
          <button type="button" onClick={() => choose(null)} className="rotulo underline underline-offset-4">
            Quitar filtros
          </button>
        )}
      </div>
      <div className="border-b border-cordel/50 pb-3">
        <button
          type="button"
          onClick={() => setRangeOpen((o) => !o)}
          aria-expanded={rangeOpen}
          data-filtro-in
          className="flex w-full items-center justify-between py-2 text-[11px] uppercase tracking-[0.06em] text-tinta-suave md:text-[clamp(11px,0.8vw,15px)]"
        >
          Categoría
          <ChevronDown
            aria-hidden
            strokeWidth={1.5}
            className={`size-4 transition-transform duration-300 ${rangeOpen ? "" : "-rotate-90"}`}
          />
        </button>
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-salida)] ${
            rangeOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden" inert={!rangeOpen}>
            {filterButton(null, "Todo", products.length)}
            {categories.map((c) => (
              <div key={c.slug}>{filterButton(c.slug, c.name, counts[c.slug])}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section ref={root} aria-label="Productos" className="contenedor grid gap-8 pb-24 pt-10 md:grid-cols-[clamp(200px,15vw,340px)_minmax(0,1fr)] md:gap-[clamp(48px,6.5vw,150px)] md:pb-32 md:pt-20">
      {/* Filtros: en escritorio, columna fija al bajar; en móvil, un desplegable. */}
      <aside className="md:sticky md:top-28 md:self-start">
        <div className="hidden md:block">{filters}</div>
        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className="flex h-11 w-full items-center justify-between rounded-full border border-cordel/70 px-5 text-[12px] font-medium uppercase tracking-[0.06em]"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal aria-hidden strokeWidth={1.5} className="size-4" />
              Filtros
              {current && <span className="normal-case tracking-normal text-tinta-suave">· {current.name}</span>}
            </span>
            <ChevronDown aria-hidden strokeWidth={1.5} className={`size-4 transition-transform duration-300 ${filtersOpen ? "rotate-180" : ""}`} />
          </button>
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-salida)] ${
              filtersOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden px-1 pt-5" inert={!filtersOpen}>
              {filters}
            </div>
          </div>
        </div>
      </aside>

      <div
        className={`grid min-w-0 content-start gap-20 transition-[opacity,translate] md:gap-28 ${
          leaving ? "translate-y-3 opacity-0 duration-200" : "translate-y-0 opacity-100 duration-500"
        }`}
      >
        {products.length === 0 ? (
          <p className="text-[15px] text-tinta-suave">Todavía no hay productos.</p>
        ) : current ? (
          <div className="grid gap-8 md:gap-10">
            <h2 data-tanda-title className="font-display text-[clamp(38px,4vw,84px)] leading-none">
              {current.name}
            </h2>
            {visible.length === 0 ? (
              <p className="text-[15px] text-tinta-suave">Todavía no hay productos en {current.name}.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {visible.map((p, i) => (
                  <ProductCard key={p.id} product={p} priority={i < 3} />
                ))}
              </div>
            )}
          </div>
        ) : (
          categories.filter((c) => counts[c.slug] > 0).map((c, index) => (
            <Carousel
              key={c.slug}
              label={c.name}
              centered
              className="max-md:-mx-4"
              // Flechas del color de la categoría (--tinte, en el envoltorio).
              arrowClass="bg-[var(--tinte)] text-tinta hover:bg-tinta hover:text-papel"
              style={{ "--tinte": c.color } as React.CSSProperties}
              header={
                <div data-tanda-title>
                  <p className="text-[clamp(20px,1.9vw,40px)] leading-tight text-tinta-suave/60">
                    {c.intro}
                  </p>
                  <h2 className="cursiva text-[clamp(32px,2.9vw,62px)] leading-[1.05]">
                    <button type="button" onClick={() => choose(c.slug)} className="text-left hover:opacity-70">
                      {c.name}
                    </button>
                  </h2>
                </div>
              }
            >
              {products
                .filter((p) => p.category.slug === c.slug)
                .map((p, i) => (
                  <div key={p.id} className="w-[76vw] max-w-[340px] shrink-0 snap-start md:w-[calc((100%-2rem)/3)] md:max-w-none">
                    <ProductCard product={p} priority={index === 0 && i < 3} />
                  </div>
                ))}
            </Carousel>
          ))
        )}
      </div>
    </section>
  );
}

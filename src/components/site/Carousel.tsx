"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Carrusel horizontal: scroll nativo con imán (se arrastra con el dedo o el
// trackpad) y flechas que avanzan de tarjeta en tarjeta. Las tarjetas se
// salen por la derecha, a sangre, como en un escaparate.
export function Carousel({
  label,
  className = "",
  centered = false,
  header,
  arrowClass = "border border-cordel/60 text-tinta hover:bg-tinta hover:text-papel",
  gutter = true,
  style,
  children,
}: {
  label: string;
  className?: string;
  /** En móvil: la tarjeta activa va centrada, con las vecinas asomando a ambos lados. */
  centered?: boolean;
  /** Si se pasa, va arriba con las flechas a su derecha (como las tandas de la tienda). */
  header?: React.ReactNode;
  /** Color de las flechas. */
  arrowClass?: string;
  /** Aire a los lados (con margen negativo, en escritorio) para que el
   *  sombreado de las tarjetas no se corte. Desactivar en carruseles a sangre. */
  gutter?: boolean;
  /** Estilo del conjunto (p. ej. --tinte para el color de las flechas). */
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current!;
    const mobile = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // En móvil (modo centrado) la tarjeta del centro manda: las vecinas se
    // encogen y se apagan un poco según lo lejos que estén del centro.
    const focus = () => {
      const cards = [...el.children] as HTMLElement[];
      if (!centered || reduced || !mobile.matches) {
        cards.forEach((c) => {
          c.style.scale = "";
          c.style.filter = "";
        });
        return;
      }
      const center = el.scrollLeft + el.clientWidth / 2;
      cards.forEach((c) => {
        const d = Math.min(Math.abs(c.offsetLeft + c.offsetWidth / 2 - center) / c.offsetWidth, 1);
        c.style.scale = String(1 - d * 0.08);
        c.style.filter = `brightness(${1 - d * 0.12})`;
      });
    };
    const update = () => {
      setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
      focus();
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [centered]);

  const step = (dir: 1 | -1) => {
    const el = track.current!;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 280) + gap), behavior: "smooth" });
  };

  const arrow = `circulo transition-[opacity,background-color,color] disabled:pointer-events-none disabled:opacity-40 ${arrowClass}`;
  const arrows = (
    <div data-carousel-arrows className={`relative z-10 flex shrink-0 gap-2 ${!header && centered ? "max-md:justify-center" : ""} ${header ? "" : className}`}>
      <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label="Anterior" className={arrow}>
        <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4" />
      </button>
      <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label="Siguiente" className={arrow}>
        <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
      </button>
    </div>
  );

  return (
    <div role="region" aria-roledescription="carrusel" aria-label={label} className="grid gap-5" style={style}>
      {header && (
        <div className="relative z-10 flex items-end justify-between gap-4">
          {header}
          {arrows}
        </div>
      )}
      <div
        ref={track}
        data-lenis-prevent-horizontal
        className={`-my-14 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain py-14 pr-4 ${
          gutter ? "md:-mx-8 md:px-8 md:scroll-px-8" : ""
        } [scrollbar-width:none] md:gap-4 [&::-webkit-scrollbar]:hidden ${
          centered ? "max-md:gap-2 max-md:px-[12vw]! max-md:scroll-px-[12vw]! max-md:[&>*]:snap-center" : ""
        } ${className}`}
      >
        {children}
      </div>
      {!header && arrows}
    </div>
  );
}

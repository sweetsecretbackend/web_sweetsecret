"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { SiteImageKey } from "@/lib/catalog";
import { SiteImg } from "@/components/site/SiteImg";
import { getLenis } from "@/components/motion/SmoothScroll";
import { Txt } from "@/components/edit/SiteContent";
import type { SiteTextKey } from "@/lib/site-texts";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Side {
  slot: SiteImageKey;
  chips: string[];
}

// Segunda sección: el texto en el centro y una foto a cada lado (Productos |
// Regalos). Las fotos llegan desde el centro, giradas, y se asientan con el
// scroll; alrededor flotan tarjetitas con lo que hay dentro de cada lado.
export function QueEncontraras({ productos, regalos }: { productos: Side; regalos: Side }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const scrub = { trigger: "[data-doors]", start: "top 95%", end: "center 55%", scrub: 0.8 };
        gsap.fromTo("[data-door='0']", { xPercent: 45, rotate: -9, scale: 0.82 }, { xPercent: 0, rotate: 0, scale: 1, ease: "none", scrollTrigger: scrub });
        gsap.fromTo("[data-door='1']", { xPercent: -45, rotate: 9, scale: 0.82 }, { xPercent: 0, rotate: 0, scale: 1, ease: "none", scrollTrigger: scrub });
        gsap.fromTo("[data-door-img]", { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: scrub });
        // Las tarjetitas flotan cada una a su velocidad.
        gsap.utils.toArray<HTMLElement>("[data-chip]").forEach((chip, i) => {
          const speed = 50 + (i % 3) * 35;
          gsap.fromTo(
            chip,
            { y: speed, opacity: 0 },
            {
              y: -speed,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: "[data-doors]", start: "top 85%", end: "bottom 20%", scrub: true },
            },
          );
        });
      });

      mm.add("(max-width: 767px)", () => {
        // Móvil: las dos fotos llegan juntas y giradas, como dos cartas, y se
        // abren en abanico a su columna; luego suben los rótulos y las etiquetas.
        const range = { trigger: "[data-doors]", start: "top 98%", end: "top 30%", scrub: 0.7 };
        gsap.fromTo(
          "[data-door='0']",
          { xPercent: 52, yPercent: 18, rotate: -14, scale: 0.78 },
          { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, ease: "power1.out", scrollTrigger: range },
        );
        gsap.fromTo(
          "[data-door='1']",
          { xPercent: -52, yPercent: 30, rotate: 12, scale: 0.78 },
          { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, ease: "power1.out", scrollTrigger: range },
        );
        gsap.fromTo("[data-door-img]", { scale: 1.45 }, { scale: 1, ease: "none", scrollTrigger: range });
        gsap.fromTo(
          "[data-door-caption]",
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.15,
            ease: "none",
            scrollTrigger: { trigger: "[data-doors]", start: "top 55%", end: "top 25%", scrub: 0.6 },
          },
        );
        gsap.fromTo(
          "[data-chip-m]",
          { y: 14, opacity: 0, scale: 0.9 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { trigger: "[data-doors]", start: "top 45%", end: "top 15%", scrub: 0.6 },
          },
        );
      });

      // La línea fina que se dibuja al bajar.
      const path = root.current!.querySelector<SVGPathElement>("[data-curve]")!;
      const length = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top 75%", end: "center center", scrub: true } },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  const goToCrea = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    // Sin que Lenis lo trate como un enlace #… normal (lo haría con su ritmo).
    e.stopPropagation();
    // En el modo edición, pulsar el texto es para editarlo.
    if (document.documentElement.classList.contains("ss-editando")) return;
    const target = document.getElementById("crea");
    if (!target) return;
    const lenis = getLenis();
    // Arranca y frena despacio (ni salto ni paseo largo).
    if (lenis) lenis.scrollTo(target, { duration: 1.7, easing: easeInOutCubic });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  const sides = [
    { ...productos, href: "/productos", title: "home.encontraras.productos", cta: "Ver productos" },
    { ...regalos, href: "/regalos", title: "home.encontraras.regalos", cta: "Ver regalos" },
  ] satisfies { title: SiteTextKey; href: string; cta: string }[];

  return (
    <section ref={root} aria-labelledby="que-encontraras" className="relative overflow-hidden py-24 md:py-[clamp(48px,8svh,144px)]">
      <svg
        aria-hidden
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-6 hidden h-[560px] w-full text-tinta md:block"
      >
        <path
          data-curve
          d="M-20 420 C 220 120, 520 60, 700 180 S 1100 520, 1460 140"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="contenedor relative">
        <div className="grid justify-items-center text-center">
          <p data-reveal className="pastilla">
            <Txt k="home.encontraras.etiqueta" />
          </p>
          <h2 id="que-encontraras" data-split className="titular mt-6 text-[clamp(44px,min(8vw,11svh),120px)]">
            <Txt k="home.encontraras.titulo" />
          </h2>
        </div>

        {/* Ancho contenido (la página va a lo ancho): las fotos no crecen sin
            fin en pantallas grandes y las tarjetitas no rozan el borde. */}
        <div
          data-doors
          className="mx-auto mt-14 grid grid-cols-2 items-start gap-x-3 gap-y-12 md:mt-[clamp(32px,5svh,96px)] md:max-w-[min(1320px,80vw)] md:grid-cols-[1fr_minmax(0,320px)_1fr] md:items-center md:gap-x-12 lg:gap-x-20"
        >
          <div data-reveal className="order-first col-span-2 mx-auto grid max-w-[36ch] gap-4 text-center md:order-none md:col-span-1 md:row-start-1 md:col-start-2">
            <p className="text-[17px] leading-relaxed md:text-[19px]">
              <Txt k="home.encontraras.texto" />
            </p>
            {/* Lleva a «Crea tu regalo», más abajo, con un desplazamiento suave. */}
            <p className="text-[15px] md:text-[16px]">
              <a
                href="#crea"
                onClick={goToCrea}
                className="group inline font-medium underline decoration-tinta/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 hover:decoration-tinta"
              >
                <Txt k="home.encontraras.nota" />
                <ArrowDown
                  aria-hidden
                  strokeWidth={1.5}
                  className="ml-1.5 inline size-4 align-[-3px] transition-transform duration-300 group-hover:translate-y-0.5"
                />
              </a>
            </p>
          </div>

          {sides.map((side, i) => (
            <Link
              key={side.href}
              href={side.href}
              data-door={i}
              className={`group relative grid gap-4 md:row-start-1 md:gap-6 ${i === 0 ? "md:col-start-1" : "md:col-start-3"}`}
            >
              <div className="relative">
                <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[var(--radius-tarjeta)] bg-kraft md:max-h-[46svh]">
                  <div data-door-img className="absolute inset-0 transition-transform duration-1000 ease-[var(--ease-salida)]">
                    <SiteImg
                      k={side.slot}
                      sizes="(min-width: 768px) 30vw, 50vw"
                      className="transition-[scale] duration-1000 ease-[var(--ease-salida)] group-hover:scale-[1.05]"
                    />
                  </div>
                </div>
                {/* Tarjetitas flotantes con lo que hay dentro (solo escritorio) */}
                <ul aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
                  {side.chips.slice(0, 4).map((chip, c) => (
                    <li
                      key={chip}
                      data-chip
                      className="absolute rounded-[10px] bg-papel/95 px-4 py-3 text-[13px] font-medium shadow-[var(--shadow-hoja)]"
                      style={chipPosition(i, c)}
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </div>
              <div data-door-caption className="flex items-end justify-between gap-3">
                <h3 className="titular text-[26px] md:text-[clamp(30px,3vw,44px)]">
                  <Txt k={side.title} italicClass="cursiva text-[28px] md:text-[clamp(32px,3.3vw,48px)]" />
                </h3>
                <span className="circulo circulo-tinta mb-1 hidden md:grid md:size-13" aria-hidden>
                  <ArrowRight strokeWidth={1.5} className="size-4" />
                </span>
              </div>
              <ul className="-mt-1 flex flex-wrap gap-1.5 md:hidden">
                {side.chips.map((chip) => (
                  <li key={chip} data-chip-m className="rounded-full bg-papel px-2.5 py-1 text-[11px] font-medium shadow-[var(--shadow-hoja)]">
                    {chip}
                  </li>
                ))}
              </ul>
              <span className="sr-only">{side.cta}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Posición de cada tarjetita: por fuera del lado exterior de la foto, escalonadas.
function chipPosition(side: number, index: number): React.CSSProperties {
  const top = [8, 36, 62, 84][index];
  const outer = index % 2 === 0 ? "-14%" : "-4%";
  return side === 0 ? { top: `${top}%`, left: outer } : { top: `${top}%`, right: outer };
}

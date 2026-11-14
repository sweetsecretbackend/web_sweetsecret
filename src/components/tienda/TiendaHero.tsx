"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { onSiteReady } from "@/lib/ready";
import { SiteImg } from "@/components/site/SiteImg";
import { Txt } from "@/components/edit/SiteContent";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Cabecera de la tienda (estructura de la referencia): foto a sangre, el
// titular repartido entre la esquina de arriba y la de abajo, una línea fina
// que se dibuja y una tarjeta que lleva a los regalos.
//
// Al entrar, por turnos: la foto se acerca, el titular sube línea a línea, la
// palabra grande entra letra a letra, se dibuja la línea y sube la tarjeta con
// su contenido. Al bajar, la foto se queda atrás: baja a un 30 % de la
// velocidad del scroll (medido en la referencia), así que el contenido de
// debajo la va tapando.
export function TiendaHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const section = root.current!;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const editing = document.documentElement.classList.contains("ss-editando");
      const pending = section.querySelectorAll<HTMLElement>("[data-tienda-in]");
      if (reduce || editing) {
        gsap.set(pending, { visibility: "visible" });
        return;
      }

      gsap.to("[data-hero-photo]", {
        y: () => section.offsetHeight * 0.3,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });

      const setup = contextSafe!(() => {
        gsap.set(pending, { visibility: "visible" });
        const title = SplitText.create("[data-hero-title]", { type: "lines", mask: "lines" });
        const big = SplitText.create("[data-hero-big]", { type: "chars" });
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .fromTo("[data-hero-zoom]", { scale: 1.28 }, { scale: 1, duration: 2.4, ease: "power3.out" }, 0)
          .from(title.lines, { yPercent: 120, duration: 1.3, stagger: 0.13 }, 0.2)
          .from(big.chars, { yPercent: 70, opacity: 0, rotate: 10, duration: 1.1, stagger: 0.045, ease: "power3.out" }, 0.5)
          .fromTo("[data-hero-line]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" }, 0.7)
          .from("[data-hero-card]", { y: 110, opacity: 0, rotate: -5, transformOrigin: "0% 100%", duration: 1.3, ease: "power3.out" }, 0.95)
          .from("[data-hero-card] > *", { y: 22, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 1.25);
      });
      return onSiteReady(setup);
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="tienda-titulo" className="relative h-[86svh] min-h-[560px] overflow-hidden bg-kraft md:h-svh">
      <div data-hero-photo className="absolute inset-0">
        <div data-hero-zoom className="absolute inset-0">
          <SiteImg k="tienda.hero" sizes="100vw" priority />
        </div>
      </div>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(30_22_14/0.38),transparent_22%),linear-gradient(160deg,rgb(30_22_14/0.38),transparent_40%),linear-gradient(340deg,rgb(30_22_14/0.42),transparent_42%)]"
      />
      <svg aria-hidden viewBox="0 0 400 300" className="pointer-events-none absolute right-[18%] top-[10%] hidden h-[38%] text-papel/80 md:block">
        <path
          data-hero-line
          d="M10 60 C 120 -20, 330 0, 380 240"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          pathLength={1}
          strokeDasharray="1"
          vectorEffect="non-scaling-stroke"
        />
        <path d="M372 226 L380 242 L388 228" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="contenedor relative flex h-full flex-col justify-between pb-8 pt-24 text-papel md:pb-[2.8vw] md:pt-32">
        <h1 id="tienda-titulo">
          <span data-tienda-in data-hero-title className="titular block text-[clamp(44px,6.4vw,124px)]">
            <Txt k="tienda.titulo" />
          </span>
          <span
            data-tienda-in
            data-hero-big
            className="cursiva mt-1 block text-[clamp(52px,8vw,156px)] leading-[0.9] md:absolute md:bottom-[2.8vw] md:right-[var(--margen)] md:mt-0"
          >
            <Txt k="tienda.titulo.cursiva" />
          </span>
        </h1>

        <div
          data-tienda-in
          data-hero-card
          className="grid w-full max-w-[300px] gap-3 rounded-[var(--radius-tarjeta)] bg-papel p-5 text-tinta shadow-[var(--shadow-hoja-alta)] md:max-w-[clamp(300px,21vw,420px)] md:p-[clamp(20px,1.4vw,28px)]"
        >
          <p className="titular text-[22px] normal-case leading-[1.05] md:text-[clamp(22px,1.6vw,32px)]">
            <Txt k="tienda.regalar.titulo" />
          </p>
          <p className="text-[13px] text-tinta-suave md:text-[clamp(13px,0.95vw,18px)]">
            <Txt k="tienda.regalar.texto" />
          </p>
          <Link href="/regalos" className="pildora pildora-tinta mt-1 min-h-10 pl-5">
            <span className="pildora-texto">
              <Txt k="tienda.regalar.boton" />
            </span>
            <span className="circulo circulo-papel size-7">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-3.5" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

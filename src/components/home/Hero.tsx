"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { onSiteReady } from "@/lib/ready";
import { SiteImg } from "@/components/site/SiteImg";
import { Txt } from "@/components/edit/SiteContent";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Primera pantalla: la foto principal a sangre, que se asienta acercándose
// mientras el telón se abre; el titular sube línea a línea. Con el scroll, la foto
// se queda atrás y el texto se aleja.
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.set("[data-hero-img]", { scale: 1.3 });
      gsap.set("[data-hero-line]", { y: 0, yPercent: 110 });
      gsap.set("[data-hero-fade]", { opacity: 0, y: 16 });

      const enter = contextSafe!(() => {
        gsap
          .timeline({ defaults: { ease: "power4.inOut" } })
          .to("[data-hero-img]", { scale: 1, duration: 2, ease: "power3.out" }, 0)
          .to("[data-hero-line]", { yPercent: 0, duration: 1.1, stagger: 0.1, ease: "power4.out" }, 0.55)
          .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }, 0.85);
      });

      // Al bajar: la foto va más despacio y el texto se desvanece hacia arriba.
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
        .to("[data-hero-parallax]", { yPercent: 18, ease: "none" }, 0)
        .to("[data-hero-copy]", { yPercent: -30, opacity: 0, ease: "none" }, 0);

      return onSiteReady(enter);
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Sweet Secret" className="relative h-svh min-h-[560px] overflow-hidden bg-crema">
      <div data-hero-frame className="absolute inset-0 overflow-hidden bg-tinta-suave">
        <div data-hero-parallax className="absolute inset-0">
          <div data-hero-img className="absolute inset-0">
            <SiteImg k="home.hero" sizes="100vw" priority />
          </div>
        </div>
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(30_22_14/0.32),rgb(30_22_14/0.12)_70%),linear-gradient(180deg,rgb(30_22_14/0.3),transparent_25%,transparent_70%,rgb(30_22_14/0.35))]"
        />
      </div>

      <div data-hero-copy className="relative grid h-full place-content-center justify-items-center px-4 text-center text-papel">
        <h1 className="text-[clamp(44px,7.4vw,112px)] font-medium leading-[0.95] tracking-[-0.03em]">
          <Txt
            k="home.hero.titulo"
            block
            line={(content) => (
              <span className="-mb-[0.18em] block overflow-hidden pb-[0.18em]">
                <span data-hero-line className="block">
                  {content}
                </span>
              </span>
            )}
          />
        </h1>
        <p data-hero-fade className="mt-5 max-w-[34ch] text-balance text-[15px] text-papel/90 md:text-[17px]">
          <Txt k="home.hero.texto" />
        </p>
      </div>

      <div data-hero-fade className="absolute inset-x-4 bottom-6 flex justify-center md:bottom-10">
        <Link href="/productos" className="pildora pildora-papel w-full max-w-[420px]">
          <span className="pildora-texto">
            <Txt k="home.hero.boton" />
          </span>
          <span className="circulo circulo-tinta">
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
          </span>
        </Link>
      </div>
    </section>
  );
}

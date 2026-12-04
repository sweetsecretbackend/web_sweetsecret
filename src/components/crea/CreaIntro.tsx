"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Feather, Gift, Package, Plus, Sparkles } from "lucide-react";
import { SiteImg } from "@/components/site/SiteImg";
import { Txt } from "@/components/edit/SiteContent";
import { onSiteReady } from "@/lib/ready";

gsap.registerPlugin(useGSAP);

interface Piece {
  id: string;
  name: string;
  imageUrl: string;
}

// Dónde se posan las burbujas de producto alrededor de la caja (% del escenario).
const SLOTS = [
  { left: "0%", top: "24%" },
  { left: "76%", top: "0%" },
  { left: "74%", top: "70%" },
  { left: "6%", top: "74%" },
] as const;

const STEPS = [
  { icon: Gift, title: "crea.paso1.titulo", text: "crea.paso1.texto" },
  { icon: Package, title: "crea.paso2.titulo", text: "crea.paso2.texto" },
  { icon: Feather, title: "crea.paso3.titulo", text: "crea.paso3.texto" },
] as const;

// Presentación de «Crea tu regalo»: el titular, qué se hace en tres pasos y la
// caja con una pieza de cada categoría que llega volando y se queda flotando.
export function CreaIntro({ pieces }: { pieces: Piece[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (document.documentElement.classList.contains("ss-editando")) return;
      gsap.set("[data-intro-box]", { scale: 0.86, rotate: -5, opacity: 0 });
      gsap.set("[data-intro-piece]", { scale: 0.3, opacity: 0, rotate: (i) => (i % 2 ? 30 : -30) });
      gsap.set("[data-intro-tag]", { y: 24, opacity: 0 });
      return onSiteReady(contextSafe!(() => {
        const tl = gsap.timeline({ delay: 0.2 });
        tl.to("[data-intro-box]", { scale: 1, rotate: 0, opacity: 1, duration: 1.3, ease: "expo.out" })
          .to("[data-intro-piece]", { scale: 1, opacity: 1, rotate: (i) => (i % 2 ? 5 : -5), duration: 1.1, ease: "back.out(1.6)", stagger: 0.12 }, "-=0.9")
          .to("[data-intro-tag]", { y: 0, opacity: 1, duration: 0.8, ease: "expo.out" }, "-=0.6");
        gsap.to("[data-intro-float]", { y: (i) => (i % 2 ? -12 : 12), duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: 0.35 });
      }));
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="crea-titulo" className="overflow-hidden pb-16 pt-8 md:pb-24 md:pt-14">
      <div className="contenedor grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-[5vw]">
        <div className="grid justify-items-start max-md:order-2">
          <h1 id="crea-titulo" data-split className="titular text-[clamp(52px,8vw,128px)]">
            <Txt k="crea.titulo" />
          </h1>
          <p data-reveal className="mt-6 max-w-[44ch] text-[16px] leading-relaxed text-tinta-suave md:text-[18px]">
            <Txt k="crea.texto" />
          </p>
          <ol className="mt-8 grid w-full max-w-[470px]">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} data-reveal data-delay={0.1 + i * 0.08} className="grid grid-cols-[34px_1fr] gap-2 border-t border-tinta/15 py-4 last:border-b">
                <Icon aria-hidden strokeWidth={1.4} className="mt-0.5 size-[18px]" />
                <div>
                  <p className="font-medium">
                    <Txt k={title} />
                  </p>
                  <p className="text-[14px] text-tinta-suave">
                    <Txt k={text} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/regalos/crea/preparar" data-reveal data-delay="0.3" className="pildora pildora-avellana mt-9 w-full max-w-[380px]">
            <span className="pildora-texto">
              <Txt k="crea.boton" />
            </span>
            <span className="circulo circulo-papel">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </span>
          </Link>
        </div>

        <div className="relative mx-auto aspect-[1/0.92] w-full max-w-[640px] max-md:order-1 max-md:w-[92%]">
          <div
            data-intro-box
            className="absolute inset-[12%_9%_7%_12%] overflow-hidden rounded-[var(--radius-tarjeta)] bg-kraft shadow-[0_40px_70px_-40px_rgb(60_40_10/0.55)]"
          >
            <SiteImg
              k="home.crea"
              priority
              sizes="(min-width: 768px) 36vw, 80vw"
              fallback={<Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/3 text-cordel" />}
            />
          </div>
          {pieces.slice(0, SLOTS.length).map((p, i) => (
            <div key={p.id} data-intro-piece className="absolute aspect-square w-[23%]" style={SLOTS[i]}>
              <div data-intro-float className="relative size-full overflow-hidden rounded-full border-[6px] border-white bg-white shadow-[0_18px_40px_-18px_rgb(60_40_10/0.45)]">
                <Image src={p.imageUrl} alt={p.name} fill sizes="(min-width: 768px) 12vw, 22vw" className="object-cover" />
              </div>
            </div>
          ))}
          <p
            data-intro-tag
            className="absolute bottom-[3%] left-[30%] flex items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-[13px] shadow-[0_14px_30px_-18px_rgb(60_40_10/0.5)]"
          >
            <span className="grid size-6 place-items-center rounded-full bg-tinta text-papel">
              <Plus aria-hidden strokeWidth={2} className="size-3.5" />
            </span>
            <Txt k="crea.burbuja" />
            <Sparkles aria-hidden strokeWidth={1.5} className="size-3.5 text-avellana" />
          </p>
        </div>
      </div>
    </section>
  );
}

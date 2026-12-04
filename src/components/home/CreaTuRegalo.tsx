"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Gift } from "lucide-react";
import { SiteImg } from "@/components/site/SiteImg";
import { Txt } from "@/components/edit/SiteContent";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Piece {
  id: string;
  name: string;
  imageUrl: string;
}

// Huecos alrededor de la caja (en % del escenario, desde el centro).
const SLOTS = [
  [-36, -33],
  [37, -36],
  [-45, 4],
  [45, 2],
  [-31, 38],
  [33, 40],
] as const;

const STEPS = [
  { title: "home.crea.paso1.titulo", text: "home.crea.paso1.texto" },
  { title: "home.crea.paso2.titulo", text: "home.crea.paso2.texto" },
  { title: "home.crea.paso3.titulo", text: "home.crea.paso3.texto" },
] as const;

// Cuarta sección: la caja en el centro y, al hacer scroll, los productos del
// catálogo llegan girando desde fuera y se colocan a su alrededor.
export function CreaTuRegalo({ products }: { products: Piece[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const scrub = { trigger: "[data-stage]", start: "top 90%", end: "center 50%", scrub: 0.9 };
      gsap.utils.toArray<HTMLElement>("[data-piece]").forEach((piece, i) => {
        const [x, y] = SLOTS[i];
        gsap.fromTo(
          piece,
          { xPercent: x * 4.5, yPercent: y * 4.5, rotate: i % 2 ? 40 : -40, scale: 0.7, opacity: 0 },
          { xPercent: 0, yPercent: 0, rotate: i % 2 ? 6 : -6, scale: 1, opacity: 1, ease: "power2.out", scrollTrigger: scrub },
        );
      });
      gsap.fromTo("[data-box]", { scale: 0.86, rotate: -4 }, { scale: 1, rotate: 0, ease: "none", scrollTrigger: scrub });
      // Después, un vaivén suave mientras la sección sigue en pantalla.
      gsap.to("[data-piece-float]", {
        y: (i) => (i % 2 ? -10 : 10),
        duration: 2.4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        stagger: 0.3,
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="crea" aria-labelledby="crea-tu-regalo" className="overflow-hidden pb-20 pt-20 md:pb-[clamp(48px,7svh,96px)] md:pt-[clamp(48px,8svh,112px)]">
      <div className="contenedor grid items-center gap-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
        {/* En móvil, el escenario (la caja y los productos) va justo después del titular. */}
        <div className="contents md:grid md:justify-items-start md:gap-7">
          <p data-reveal className="pastilla justify-self-start max-md:order-1">
            <Txt k="home.crea.etiqueta" />
          </p>
          <h2 id="crea-tu-regalo" data-split className="titular text-[clamp(44px,min(7vw,10svh),104px)] max-md:order-1">
            <Txt k="home.crea.titulo" />
          </h2>
          <p data-reveal className="max-w-[40ch] text-[16px] leading-relaxed text-tinta-suave max-md:order-3 md:text-[17px]">
            <Txt k="home.crea.texto" />
          </p>

          <ol className="grid w-full max-w-md max-md:order-3">
            {STEPS.map((step, i) => (
              <li key={step.title} data-reveal data-delay={i * 0.08} className="grid grid-cols-[48px_1fr] gap-2 border-t border-cordel/50 py-4">
                <span className="cifra rotulo pt-0.5 text-[11px] text-tinta-suave">0{i + 1}</span>
                <div>
                  <p className="font-medium">
                    <Txt k={step.title} />
                  </p>
                  <p className="text-[14px] text-tinta-suave">
                    <Txt k={step.text} />
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <Link href="/regalos/crea" data-reveal className="pildora pildora-avellana w-full max-w-md max-md:order-3">
            <span className="pildora-texto">
              <Txt k="home.crea.boton" />
            </span>
            <span className="circulo circulo-papel">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </span>
          </Link>
        </div>

        {/* En móvil, más estrecho: los productos de los lados sobresalen un 5,5 % del escenario y, a todo el ancho, rozaban el borde de la pantalla. */}
        <div data-stage className="relative mx-auto aspect-square w-full max-w-[min(640px,74svh)] max-md:order-2 max-md:my-4 max-md:w-[84%]">
          <div
            data-box
            className="absolute left-1/2 top-1/2 aspect-square w-[54%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[var(--radius-tarjeta)] bg-kraft shadow-[0_30px_60px_-30px_rgb(60_40_10/0.45)]"
          >
            <SiteImg
              k="home.crea"
              sizes="(min-width: 768px) 30vw, 54vw"
              fallback={<Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/3 text-cordel" />}
            />
          </div>

          <ul>
            {products.slice(0, SLOTS.length).map((p, i) => (
              <li
                key={p.id}
                className="absolute aspect-square w-[21%] -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${50 + SLOTS[i][0]}%`, top: `${50 + SLOTS[i][1]}%` }}
              >
                <div data-piece className="size-full">
                  <div
                    data-piece-float
                    className="relative size-full overflow-hidden rounded-full border-[3px] border-papel bg-papel shadow-[0_14px_30px_-16px_rgb(60_40_10/0.5)]"
                  >
                    <Image src={p.imageUrl} alt={p.name} fill sizes="(min-width: 768px) 12vw, 21vw" className="object-cover" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

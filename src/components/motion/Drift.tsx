"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Desplaza su contenido más rápido que la página mientras cruza la pantalla:
// parece flotar por encima de lo que tiene detrás. `speed` es lo que se
// adelanta por cada píxel de scroll (0,2 = un 20 % más rápido); en móvil va
// a la mitad salvo que se diga otra cosa.
export function Drift({ speed = 0.08, mobileSpeed, children }: { speed?: number; mobileSpeed?: number; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767.98px)" }, (ctx) => {
        const s = ctx.conditions!.desktop ? speed : (mobileSpeed ?? speed / 2);
        const el = root.current!;
        // Recorrido total mientras cruza: desde que asoma por abajo hasta que sale por arriba.
        const travel = () => (window.innerHeight + el.offsetHeight) * s;
        gsap.fromTo(
          el,
          { y: () => travel() / 2 },
          {
            y: () => -travel() / 2,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          },
        );
      });
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}

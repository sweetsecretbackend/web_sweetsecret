"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Foto grande ligada al scroll (como las colecciones de la referencia): al
// entrar, el marco se abre desde una franja y la foto se acerca; mientras cruza
// la pantalla, la foto sube dentro del marco más despacio que la página.
export function ScrollImage({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const frame = root.current!;
      const inner = frame.querySelector<HTMLElement>("[data-scroll-image]")!;
      gsap.fromTo(
        frame,
        { clipPath: "inset(18% 8% 0% 8%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "top 25%", scrub: 0.6 },
        },
      );
      gsap.fromTo(
        inner,
        { yPercent: -14, scale: 1.25 },
        {
          yPercent: 10,
          scale: 1.05,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`overflow-hidden ${className}`}>
      <div data-scroll-image className="absolute inset-0">
        {children}
      </div>
    </div>
  );
}

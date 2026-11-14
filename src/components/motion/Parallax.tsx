"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Desplaza su contenido mientras cruza la pantalla (`amount` en % de su alto):
// la foto se mueve más despacio que la página. Agranda el contenido lo justo
// para que nunca se vea el borde.
export function Parallax({
  amount = 10,
  className = "",
  children,
}: {
  amount?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const shift = () => (root.current!.offsetHeight * amount) / 100;
      gsap.fromTo(
        root.current!.firstElementChild,
        { y: () => -shift() },
        {
          y: shift,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`overflow-hidden ${className}`}>
      <div className="absolute inset-x-0" style={{ top: `-${amount}%`, bottom: `-${amount}%` }}>
        {children}
      </div>
    </div>
  );
}

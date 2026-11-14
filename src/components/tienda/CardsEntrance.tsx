"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { onSiteReady } from "@/lib/ready";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Entrada de las tarjetas de producto ([data-card]) que contiene: suben
// girando un poco y se asientan, por grupos, según entran en pantalla.
export function useCardsEntrance(scope: React.RefObject<HTMLElement | null>, dependencies: unknown[] = []) {
  useGSAP(
    (_context, contextSafe) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set("[data-card]", { opacity: 1 });
        return;
      }
      const setup = contextSafe!(() => {
        ScrollTrigger.batch(gsap.utils.toArray<HTMLElement>("[data-card]", scope.current), {
          start: "top 94%",
          once: true,
          onEnter: (cards) =>
            gsap.fromTo(
              cards,
              { opacity: 0, y: 110, rotate: 6, transformOrigin: "0% 100%" },
              { opacity: 1, y: 0, rotate: 0, duration: 1.25, stagger: 0.13, ease: "power3.out" },
            ),
        });
        ScrollTrigger.refresh();
      });
      return onSiteReady(setup);
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}

export function CardsEntrance({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useCardsEntrance(root);
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { onSiteReady } from "@/lib/ready";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Apariciones al hacer scroll para toda la web, declaradas con atributos en el
// HTML (sirven en componentes de servidor):
//   data-reveal            sube y aparece al entrar en pantalla
//   data-reveal="fade"     solo aparece
//   data-reveal="right"    entra deslizándose desde la derecha (tarjetas de carrusel)
//   data-split             titular que entra línea a línea, cada una desde su máscara
//   data-delay="0.2"       retraso en segundos
// Todo espera a la señal de la pantalla de carga, para no animarse debajo del telón.
export function Reveals() {
  const pathname = usePathname();

  useGSAP(
    (_context, contextSafe) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Modo edición de la admin: todo quieto y a la vista (ver EditBar).
      if (document.documentElement.classList.contains("ss-editando")) return;
      const delay = (el: HTMLElement) => Number(el.dataset.delay ?? 0);

      const setup = contextSafe!(() => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          const mode = el.dataset.reveal;
          gsap.fromTo(
            el,
            { opacity: 0, y: mode === "fade" || mode === "right" ? 0 : 36, x: mode === "right" ? 90 : 0 },
            {
              opacity: 1,
              y: 0,
              x: 0,
              duration: 1.1,
              delay: delay(el),
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "linea",
            autoSplit: true,
            onSplit: (self) => {
              // Aire bajo cada máscara para no cortar la g, la j o la y: en
              // proporción a la letra más grande de la línea (el tamaño suele
              // ir en un span interior, no en el titular).
              self.lines.forEach((line) => {
                const sizes = [line, ...line.querySelectorAll<HTMLElement>("*")].map((n) =>
                  parseFloat(getComputedStyle(n).fontSize),
                );
                const pad = `${Math.ceil(Math.max(...sizes) * 0.22)}px`;
                gsap.set(line.parentElement, { paddingBottom: pad, marginBottom: `-${pad}` });
              });
              gsap.set(el, { visibility: "visible" });
              return gsap.from(self.lines, {
                yPercent: 135,
                duration: 1.1,
                stagger: 0.09,
                delay: delay(el),
                ease: "power4.out",
                scrollTrigger: { trigger: el, start: "top 90%", once: true },
              });
            },
          });
        });

        // Las medidas cambian cuando terminan de cargar fuentes e imágenes.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });

      return onSiteReady(setup);
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}

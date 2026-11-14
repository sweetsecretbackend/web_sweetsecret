"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { markSiteReady } from "@/lib/ready";
import { Wordmark } from "@/components/site/Wordmark";

gsap.registerPlugin(useGSAP);

// Se ejecuta antes del primer pintado: marca que hay JS (para ocultar lo que
// aparecerá con animación) y salta la pantalla de carga si se prefiere
// movimiento reducido o en el panel de administración.
export const LOADER_BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add("js");try{if(location.pathname.indexOf("/admin")===0||matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("ss-sin-carga");if(sessionStorage.getItem("ss-editar")==="1")d.classList.add("ss-editando","ss-sin-carga")}catch(e){}})();`;

// Telón de cada carga completa de la página (no al navegar dentro de la web):
// aparece el logo, se marca la costura por el centro y el telón se parte en
// dos y se abre a izquierda y derecha, como un regalo.
export function Loader() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      if (html.classList.contains("ss-sin-carga")) {
        markSiteReady();
        return;
      }
      html.style.overflow = "hidden";
      const tl = gsap.timeline({
        delay: 0.15,
        onComplete: () => {
          html.style.overflow = "";
          html.classList.add("ss-sin-carga");
        },
      });
      tl.fromTo("[data-logo]", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" })
        .fromTo("[data-seam]", { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "power3.inOut" }, "+=0.15")
        .add(markSiteReady, "+=0.05")
        .to("[data-half='0']", { xPercent: -100, duration: 1.25, ease: "power4.inOut" }, "<")
        .to("[data-half='1']", { xPercent: 100, duration: 1.25, ease: "power4.inOut" }, "<")
        .to("[data-seam]", { opacity: 0, duration: 0.3 }, "<");
      return () => {
        html.style.overflow = "";
      };
    },
    { scope: root },
  );

  // Cada mitad lleva el logo entero, recortado: al separarse, el logo se parte.
  const half = (side: 0 | 1) => (
    <div
      data-half={side}
      className={`absolute inset-y-0 w-1/2 overflow-hidden bg-tinta ${side === 0 ? "left-0" : "right-0"}`}
    >
      <div className={`absolute inset-y-0 grid w-screen place-items-center ${side === 0 ? "left-0" : "right-0"}`}>
        <span data-logo className="opacity-0">
          <Wordmark size="xl" />
        </span>
      </div>
    </div>
  );

  return (
    <div
      ref={root}
      data-loader
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] text-papel [&_.text-tinta]:text-papel"
    >
      {half(0)}
      {half(1)}
      <span data-seam className="absolute inset-y-0 left-1/2 w-px origin-center scale-y-0 bg-papel/35" />
    </div>
  );
}

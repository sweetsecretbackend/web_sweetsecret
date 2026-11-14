"use client";

import gsap from "gsap";

// Transición de tarjeta a ficha (como la referencia): desde la tarjeta pulsada
// crece el color de fondo de la web hasta ocupar la pantalla, se navega, y la ficha lo retira al
// montarse. El telón vive fuera de React para sobrevivir a la navegación.

let curtain: HTMLDivElement | null = null;
let safety: number | undefined;

export function expandCard(from: HTMLElement): Promise<void> {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  curtain?.remove();
  const r = from.getBoundingClientRect();
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, {
    position: "fixed",
    zIndex: "60",
    pointerEvents: "none",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    borderRadius: getComputedStyle(from).borderRadius,
    background: "var(--color-crema)",
  });
  document.body.appendChild(el);
  curtain = el;
  // Por si la ficha no llega a retirarlo (error de red, etc.).
  window.clearTimeout(safety);
  safety = window.setTimeout(releaseCurtain, 5000);

  return new Promise((resolve) => {
    gsap.to(el, {
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      borderRadius: 0,
      duration: 0.75,
      ease: "power3.inOut",
      onComplete: resolve,
    });
  });
}

export function releaseCurtain() {
  const el = curtain;
  if (!el) return;
  curtain = null;
  window.clearTimeout(safety);
  gsap.to(el, { opacity: 0, duration: 0.6, ease: "power2.out", delay: 0.05, onComplete: () => el.remove() });
}

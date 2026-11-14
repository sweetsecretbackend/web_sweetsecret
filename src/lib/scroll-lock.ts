import { getLenis } from "@/components/motion/SmoothScroll";

// Bloquea el scroll de la página (cesta, menú móvil). El hueco de la barra
// está reservado con `scrollbar-gutter: stable`, así que no hay salto lateral.
export function lockScroll() {
  getLenis()?.stop();
  document.documentElement.style.overflow = "hidden";
  return () => {
    getLenis()?.start();
    document.documentElement.style.overflow = "";
  };
}

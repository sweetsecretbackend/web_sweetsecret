"use client";

import { useEffect, useRef, useState } from "react";

// Flecha curva de las fichas: sale de la parte de arriba de la foto
// ([data-foto]), sube en arco y entra en el bloque blanco de la información
// ([data-panel]), señalándolo en general. Se mide sobre la marcha (al cambiar
// de tamaño y al bajar), así que siempre une las dos cosas. Solo en escritorio.
export function CurvedArrow() {
  const svg = useRef<SVGSVGElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string; head: string } | null>(null);

  useEffect(() => {
    const el = svg.current;
    const section = el?.parentElement;
    if (!el || !section) return;
    const measure = () => {
      const photo = section.querySelector("[data-foto]");
      const panel = section.querySelector("[data-panel]");
      if (!photo || !panel || innerWidth < 768) return setGeo(null);
      const s = section.getBoundingClientRect();
      const p = photo.getBoundingClientRect();
      const b = panel.getBoundingClientRect();
      // Salida: borde derecho de la foto, cerca de su esquina de arriba.
      const sx = p.right - s.left + 4;
      const sy = p.top - s.top + p.height * 0.12;
      // Llegada: ya dentro del bloque blanco, a la altura del primer tercio de la foto.
      const ex = b.left - s.left + 34;
      const ey = p.top - s.top + p.height * 0.32;
      const top = sy - Math.max(70, (ex - sx) * 0.5);
      const c1 = [sx + (ex - sx) * 0.35, top];
      // Entra en el bloque de lado y bajando un poco.
      const c2 = [ex - (ex - sx) * 0.35, ey - (ey - top) * 0.55];
      // Punta: dos trazos hacia atrás, a ±28° de la dirección de llegada.
      const ang = Math.atan2(ey - c2[1], ex - c2[0]);
      const tip = (a: number) => [ex - 15 * Math.cos(ang + a), ey - 15 * Math.sin(ang + a)].map((n) => n.toFixed(1)).join(" ");
      setGeo({
        w: s.width,
        h: s.height,
        d: `M${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1.map((n) => n.toFixed(1)).join(" ")}, ${c2.map((n) => n.toFixed(1)).join(" ")}, ${ex.toFixed(1)} ${ey.toFixed(1)}`,
        head: `M${tip(0.49)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${tip(-0.49)}`,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    window.addEventListener("resize", measure);
    // La foto puede ir fija (ficha de caja): al bajar, la flecha la sigue.
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <svg
      ref={svg}
      aria-hidden
      width={geo?.w ?? 0}
      height={geo?.h ?? 0}
      viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : undefined}
      className="pointer-events-none absolute left-0 top-0 z-10 hidden overflow-visible text-tinta/55 md:block"
    >
      {geo && (
        <>
          <path
            d={geo.d}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            className="animate-[trazo_1.6s_var(--ease-salida)_0.7s_both]"
          />
          <path
            d={geo.head}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-[aparece_0.4s_ease-out_1.9s_both]"
          />
        </>
      )}
    </svg>
  );
}

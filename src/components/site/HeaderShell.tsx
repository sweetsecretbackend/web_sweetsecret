"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Páginas que empiezan con una foto a sangre: ahí la cabecera flota encima,
// transparente y en color papel, hasta que se baja.
const OVERLAY_ROUTES = ["/", "/productos"];
// Páginas que empiezan pegadas arriba pero con la cabecera en tinta (sin
// hueco): /regalos, cuya sección fija debe empezar a moverse desde el primer
// scroll (con hueco, había un tramo de scroll vertical antes).
const FLUSH_ROUTES = ["/regalos"];
// Fichas de producto y de caja: el panel de información sube hasta arriba del todo.
const isFlush = (pathname: string) =>
  FLUSH_ROUTES.includes(pathname) || /^\/productos\/[^/]+\/[^/]+$/.test(pathname) || /^\/cajas\/[^/]+$/.test(pathname);

// Comportamiento de la cabecera: fija, se esconde al bajar y vuelve al subir.
// Arriba del todo es transparente; en cuanto hay scroll toma fondo papel.
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const overlay = OVERLAY_ROUTES.includes(pathname);
  const flush = overlay || isFlush(pathname);
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y < 24);
      if (Math.abs(y - last) > 6) setHidden(y > last && y > 160);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const light = overlay && atTop;

  return (
    <>
      <header
        data-light={light || undefined}
        className={`group/header fixed inset-x-0 top-0 z-40 transition-[translate,background-color,color] duration-500 ease-[var(--ease-salida)] ${
          hidden ? "-translate-y-full" : ""
        } ${
          light
            ? "text-papel [&_[data-wordmark]]:text-papel [&_[data-header-pill]]:bg-papel/90 [&_[data-header-pill]]:text-tinta"
            : `text-tinta [&_[data-header-pill]]:bg-tinta [&_[data-header-pill]]:text-papel ${atTop ? "" : "bg-papel/90 backdrop-blur-md"}`
        }`}
      >
        {children}
      </header>
      {/* Hueco de la cabecera fija en las páginas que no empiezan con una foto a sangre */}
      {!flush && <div aria-hidden className="h-16 md:h-20" />}
    </>
  );
}

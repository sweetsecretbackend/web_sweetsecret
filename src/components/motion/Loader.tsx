"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { markSiteReady } from "@/lib/ready";
import { Wordmark } from "@/components/site/Wordmark";
import { useSiteContent } from "@/components/edit/SiteContent";

// Logo completo oficial (1648×529): «Sweet» y «Secret» se montan una sobre
// otra (la «S» de Secret entra por debajo de la «t»), así que un corte recto
// partiría letras. Por eso el logo no lo cortan las hojas del telón: cada
// palabra es el logo recortado por esta línea, que pasa entre ellas sin tocar
// la tinta y acaba entre «MORE THAN» y «A GIFT», y viaja con su hoja. Puntos
// [x, y] en fracciones del logo, de arriba abajo (sale de segmentar el PNG por
// componentes conexos: .impeccable/review/logo-corte.cjs).
const WORDS_CUT: [number, number][] = [
  [0.4776, 0], [0.4806, 0.0701], [0.49, 0.1402], [0.5253, 0.2936], [0.5297, 0.2955], [0.5303, 0.3011],
  [0.498, 0.4091], [0.4727, 0.5076], [0.4612, 0.5947], [0.4612, 0.6553], [0.4666, 0.7027], [0.4866, 0.7879],
  // Por debajo de la «S» solo queda el lema: baja recto por el centro del
  // hueco entre «THAN» (acaba en 879) y «A» (empieza en 939).
  [0.5035, 0.8371], [0.5516, 0.87], [0.5516, 1],
];
// Con otro logo (o sin logo), corte recto por el centro.
const STRAIGHT_CUT: [number, number][] = [[0.5, 0], [0.5, 1]];
// Lo que cada palabra asoma al otro lado del centro: «Sweet» llega hasta 879 px
// y «Secret» empieza en 769 (el centro es 824), 55 px. Al abrirse, cada palabra
// arranca un instante antes que su hoja y se aparta un poco (WORDS_APART, en %
// del ancho del logo): cuando la hoja empieza a moverse, la palabra ya no
// asoma al otro lado del centro, así nunca se ve por el hueco del telón.
const WORDS_APART = (90 / 1648) * 100;
const clips = (cut: [number, number][]) => {
  const pts = cut.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(",");
  return [`polygon(0% 0%,${pts},0% 100%)`, `polygon(${pts},100% 100%,100% 0%)`];
};
const WORD_CLIPS = { official: clips(WORDS_CUT), other: clips(STRAIGHT_CUT) };

gsap.registerPlugin(useGSAP);

// Se ejecuta antes del primer pintado: marca que hay JS (para ocultar lo que
// aparecerá con animación) y salta la pantalla de carga si se prefiere
// movimiento reducido o en el panel de administración.
export const LOADER_BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add("js");try{if(location.pathname.indexOf("/admin")===0||matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("ss-sin-carga");if(sessionStorage.getItem("ss-editar")==="1")d.classList.add("ss-editando","ss-sin-carga")}catch(e){}})();`;

// Telón de cada carga completa de la página (no al navegar dentro de la web):
// aparece el logo y el telón se parte en dos por el centro y se abre a
// izquierda y derecha, como un regalo. Cada mitad del logo (una palabra con
// su parte del lema) va en su capa, por encima del telón, y
// se mueve con su hoja; con el logo oficial, al arrancar se adelanta un poco
// para que la otra palabra no quede cortada. Es un único movimiento.
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const { images } = useSiteContent();
  // Se reconoce por el nombre del archivo.
  const official = !!images.logo?.url.includes("logo-sweet-secret-completo");

  useGSAP(
    () => {
      const html = document.documentElement;
      if (html.classList.contains("ss-sin-carga")) {
        markSiteReady();
        return;
      }
      html.style.overflow = "hidden";
      const away = { duration: 1, ease: "power3.inOut" };
      // Las palabras arrancan 0,1 s antes que las hojas: en ese tiempo ya se han
      // apartado lo que asomaban al otro lado del centro.
      const lead = { duration: 0.3, ease: "power2.out" };
      const apart = official ? WORDS_APART : 0;
      // El logo entra con CSS en el primer pintado (sin esperar a que cargue
      // el JS); el telón se abre en cuanto ha estado ~0,4 s a la vista.
      const tl = gsap.timeline({
        delay: Math.max(0.05, 0.85 - performance.now() / 1000),
        onComplete: () => {
          html.style.overflow = "";
          html.classList.add("ss-sin-carga");
        },
      });
      tl.add(markSiteReady)
        .to("[data-word='0']", { xPercent: -apart, ...lead }, 0)
        .to("[data-word='1']", { xPercent: apart, ...lead }, 0)
        .to("[data-half='0']", { xPercent: -50, ...away }, 0.1)
        .to("[data-half='1']", { xPercent: 50, ...away }, 0.1);
      return () => {
        html.style.overflow = "";
      };
    },
    { scope: root, dependencies: [official] },
  );

  const clip = WORD_CLIPS[official ? "official" : "other"];
  // Cada hoja es la pantalla entera recortada por la mitad; encima, su mitad
  // del logo, que se mueve con ella (mismo data-half). Las hojas se solapan
  // 1 px: el centro suele caer en medio píxel y, sin solape, la unión de las
  // dos se transparentaba como una línea vertical.
  const half = (side: 0 | 1) => (
    <div
      key={`hoja-${side}`}
      data-half={side}
      className={`absolute inset-0 bg-tinta ${side === 0 ? "[clip-path:inset(0_calc(50%-1px)_0_0)]" : "[clip-path:inset(0_0_0_calc(50%-1px))]"}`}
    />
  );
  const word = (side: 0 | 1) => (
    <div key={`palabra-${side}`} data-half={side} className="absolute inset-0 grid place-items-center">
      <span data-logo>
        <span data-word={side} className="block" style={{ clipPath: clip[side] }}>
          <Wordmark size="telon" center />
        </span>
      </span>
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
      {word(0)}
      {word(1)}
    </div>
  );
}

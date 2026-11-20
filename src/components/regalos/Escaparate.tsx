"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Gift, Sparkles } from "lucide-react";
import { BOX_TINTS } from "@/lib/catalog";
import { formatEuros } from "@/lib/format";
import { onSiteReady } from "@/lib/ready";
import type { BoxTypeDetail } from "@/lib/types";
import { getLenis } from "@/components/motion/SmoothScroll";
import { SiteImg } from "@/components/site/SiteImg";
import { Txt } from "@/components/edit/SiteContent";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Escaparate de las cajas prediseñadas (/regalos): un recorrido horizontal a
// pantalla completa, igual en escritorio y en móvil.
//
// La sección se queda fija desde el primer scroll y, al bajar, la pista pasa
// de lado panel a panel: entrada (foto a la izquierda) → una caja por panel
// (las que haya, en su orden) → «Crea tu regalo» (foto a la derecha). Cada
// panel ocupa la pantalla entera: mientras se ve uno, no asoma el siguiente.
// El ritmo va por tramos (PACE): quieto un rato en cada panel y un paso
// rápido al siguiente. Mientras, el fondo cambia al color de cada caja, la
// foto se abre al llegar y se mueve despacio por dentro, el número grande va
// a su aire, los datos entran escalonados y las fotos se inclinan un poco con
// la velocidad. Abajo, sobre las cajas: contador, progreso y nombres (o
// puntos) para saltar a cada una.
//
// Se fija con `position: sticky` dentro de un contenedor tan alto como el
// recorrido (no con el `pin` de ScrollTrigger): en los móviles reales el
// scroll va en otro hilo y con inercia, y el pin (cambiar a `fixed` por JS al
// entrar y al salir) daba tirones; además, al esconderse la barra del
// navegador la pantalla crece y la sección no: el contenedor se pinta del mismo
// color, así esa franja no se nota. Igual en iPhone, Android y escritorio.
//
// Con movimiento reducido no se fija: la pista se desliza en horizontal de
// forma nativa. En el modo edición se fija igual (para llegar a cada caja),
// pero sin animaciones de entrada.

// ── Ritmo del recorrido, en pantallas de scroll (1 = el alto de la ventana) ──
// Más alto = hay que bajar más para ese tramo (va más lento).
const PACE = {
  /** Pausa breve con cada panel a la vista (las fotos siguen moviéndose por dentro). */
  dwell: 0.25,
  /** Paso de un panel al siguiente: largo = la pista se mueve más despacio. */
  travel: 1.1,
  /** Curva del paso: frena poco a poco al llegar a cada panel y arranca igual de suave. */
  ease: "sine.inOut",
  /** En móvil, todo el recorrido pide menos scroll (proporción del de escritorio). */
  mobile: 0.5,
};

const pad = (n: number) => String(n).padStart(2, "0");

function availability(box: BoxTypeDetail) {
  if (box.stock > 0) return "En stock";
  return box.allowBackorder ? "Se prepara por encargo" : "Agotada";
}

/** Color en un punto de la pista, mezclando los de los paneles vecinos. */
function blend(center: number, mids: number[], colors: string[]) {
  if (center <= mids[0]) return colors[0];
  for (let i = 0; i < mids.length - 1; i++) {
    if (center <= mids[i + 1]) {
      const t = (center - mids[i]) / (mids[i + 1] - mids[i]);
      return gsap.utils.interpolate(colors[i], colors[i + 1], gsap.parseEase("power2.inOut")(t));
    }
  }
  return colors[colors.length - 1];
}

export function Escaparate({ boxes }: { boxes: BoxTypeDetail[] }) {
  const root = useRef<HTMLElement>(null);
  // Contenedor alto por el que «viaja» la sección fija (sticky).
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  // Saltar a una caja (lo define el modo: fijado o nativo).
  const goTo = useRef<(i: number) => void>(() => {});

  useGSAP(
    (_context, contextSafe) => {
      const section = root.current!;
      const trackEl = track.current!;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const editing = document.documentElement.classList.contains("ss-editando");
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", section);
      const boxPanels = gsap.utils.toArray<HTMLElement>("[data-box-panel]", section);

      // Colores reales de los tokens (GSAP no mezcla var(--…)).
      const probe = document.createElement("span");
      section.appendChild(probe);
      const rgb = (css: string) => {
        probe.style.color = css;
        return getComputedStyle(probe).color;
      };
      const papel = rgb("var(--color-papel)");
      const crema = rgb("var(--color-crema)");
      const colors = panels.map((el) =>
        el.dataset.tint ? gsap.utils.interpolate(papel, rgb(el.dataset.tint), 0.62) : crema,
      );
      probe.remove();

      // Medidas de la pista (se rehacen al cambiar el tamaño de la ventana).
      let mids: number[] = [];
      let boxMids: number[] = [];
      const measure = () => {
        mids = panels.map((p) => p.offsetLeft + p.offsetWidth / 2);
        boxMids = boxPanels.map((p) => p.offsetLeft + p.offsetWidth / 2);
      };

      // Entradas de los datos de cada panel (cajas y cierre): se reproducen al
      // tener un tercio del panel a la vista y se rebobinan al salir del todo.
      const reveals = new Map<HTMLElement, gsap.core.Timeline>();
      const shown = new Set<HTMLElement>();

      let current = 0;
      // Todo lo que depende de cuánto se ha desplazado la pista (x) y del ancho visible.
      const paint = (x: number, width: number) => {
        const center = x + width / 2;
        if (mids.length) {
          const color = blend(center, mids, colors);
          section.style.backgroundColor = color;
          if (outer.current) outer.current.style.backgroundColor = color;
        }

        if (boxMids.length) {
          let best = 0;
          boxMids.forEach((m, i) => {
            if (Math.abs(m - center) < Math.abs(boxMids[best] - center)) best = i;
          });
          if (best !== current) {
            current = best;
            setActive(best);
          }
          const first = boxPanels[0];
          const last = boxPanels[boxPanels.length - 1];
          bar.current?.toggleAttribute("data-on", center > first.offsetLeft && center < last.offsetLeft + last.offsetWidth);
          const span = boxMids[boxMids.length - 1] - boxMids[0];
          const progress = span > 0 ? gsap.utils.clamp(0, 1, (center - boxMids[0]) / span) : 1;
          if (fill.current) fill.current.style.scale = `${progress} 1`;
        }

        reveals.forEach((tl, panel) => {
          const left = panel.offsetLeft;
          const visible = Math.max(0, Math.min(left + panel.offsetWidth, x + width) - Math.max(left, x)) / width;
          if (visible > 0.35 && !shown.has(panel)) {
            shown.add(panel);
            tl.play();
          } else if (visible < 0.02 && shown.has(panel)) {
            shown.delete(panel);
            tl.pause(0);
          }
        });
      };

      const buildReveal = (panel: HTMLElement) => {
        const tl = gsap.timeline({ paused: true });
        tl.from(panel.querySelectorAll("[data-in]"), { y: 28, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out" }, 0);
        const rows = panel.querySelectorAll("[data-row]");
        if (rows.length) tl.from(rows, { y: 14, opacity: 0, duration: 0.7, stagger: 0.04, ease: "power3.out" }, 0.25);
        const name = panel.querySelector<HTMLElement>("[data-name]");
        if (name) {
          const split = SplitText.create(name, { type: "lines", mask: "lines" });
          // Aire bajo la máscara para no cortar la y o la g.
          const air = `${Math.ceil(parseFloat(getComputedStyle(name).fontSize) * 0.22)}px`;
          split.lines.forEach((line) => gsap.set(line.parentElement, { paddingBottom: air, marginBottom: `-${air}` }));
          tl.from(split.lines, { yPercent: 125, duration: 1.05, stagger: 0.08, ease: "power4.out" }, 0.05);
        }
        return tl;
      };

      // ── Desplazamiento nativo (movimiento reducido) ──
      const native = () => {
        measure();
        const onScroll = () => paint(section.scrollLeft, section.clientWidth);
        const onResize = () => {
          measure();
          onScroll();
        };
        onScroll();
        section.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        goTo.current = (i) => section.scrollTo({ left: boxPanels[i].offsetLeft });
        return () => {
          section.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onResize);
          section.style.backgroundColor = "";
        };
      };

      // ── Recorrido fijado ──
      const pinned = (mobile: boolean) => {
        const wrap = outer.current!;
        gsap.set(section, { position: "sticky", top: 0, overflowX: "hidden", scrollSnapType: "none" });
        measure();

        // Línea de tiempo en «pantallas de scroll»: quieto en cada panel y paso al siguiente.
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        const holdAt: number[] = [];
        let t = 0;
        panels.forEach((_panel, k) => {
          holdAt[k] = t;
          t += PACE.dwell;
          if (k < panels.length - 1) {
            tl.to(trackEl, { x: () => -panels[k + 1].offsetLeft, duration: PACE.travel, ease: PACE.ease }, t);
            t += PACE.travel;
          }
        });
        tl.set({}, {}, t); // el último panel también se queda quieto su tramo

        if (!editing) {
          panels.forEach((panel, k) => {
            const from = Math.max(0, holdAt[k] - PACE.travel); // empieza a entrar
            const to = Math.min(t, holdAt[k] + PACE.dwell + PACE.travel); // termina de salir
            if (panel.hasAttribute("data-box-panel")) {
              const frame = panel.querySelector("[data-frame]");
              const img = panel.querySelector("[data-frame-img]");
              const num = panel.querySelector("[data-num]");
              // La foto se va abriendo desde la derecha al ritmo del scroll
              // mientras llega (y termina de abrirse ya con la caja a la vista)…
              if (frame)
                tl.fromTo(
                  frame,
                  { clipPath: "inset(12% 0% 12% 100% round 14px)" },
                  { clipPath: "inset(0% 0% 0% 0% round 14px)", duration: PACE.travel + PACE.dwell / 2 },
                  from,
                );
              // …y por dentro se aleja y se desliza despacio todo el rato que se ve.
              if (img) tl.fromTo(img, { xPercent: -7, scale: 1.25 }, { xPercent: 7, scale: 1.05, duration: to - from }, from);
              if (num) tl.fromTo(num, { xPercent: 40 }, { xPercent: -40, duration: to - from }, from);
              reveals.set(panel, buildReveal(panel));
            } else if (k === 0) {
              const img = panel.querySelector("[data-intro-img]");
              if (img) tl.to(img, { xPercent: 10, scale: 1.08, duration: to - from }, 0);
            } else {
              const frame = panel.querySelector("[data-out-frame]");
              const img = panel.querySelector("[data-out-img]");
              if (frame)
                tl.fromTo(
                  frame,
                  { clipPath: "inset(0% 0% 0% 100%)" },
                  { clipPath: "inset(0% 0% 0% 0%)", duration: PACE.travel + PACE.dwell / 2 },
                  from,
                );
              if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: to - from }, from);
              reveals.set(panel, buildReveal(panel));
            }
          });
        }

        tl.eventCallback("onUpdate", () => paint(-(gsap.getProperty(trackEl, "x") as number), section.clientWidth));

        // Las fotos se inclinan con la velocidad y vuelven al parar.
        const leaners = gsap.utils.toArray<HTMLElement>("[data-skew]", section);
        const skewTo = leaners.length && !editing ? gsap.quickTo(leaners, "skewX", { duration: 0.5, ease: "power3" }) : null;
        const settle = gsap.delayedCall(0.15, () => skewTo?.(0)).pause();

        // Recorrido en px: cada «pantalla de scroll» de PACE es el alto de la
        // ventana (en móvil, menos). El contenedor mide eso + la sección, y la
        // sección sticky se queda arriba justo ese recorrido.
        const distance = () => Math.round(tl.duration() * window.innerHeight * (mobile ? PACE.mobile : 1));
        const size = () => {
          wrap.style.height = `${distance() + section.offsetHeight}px`;
        };
        size();
        ScrollTrigger.addEventListener("refreshInit", size);

        // Pantallas táctiles: cada deslizamiento lleva a la caja siguiente o a la
        // anterior (ver más abajo); el scroll ya llega suave, así que la pista
        // lo sigue casi sin retraso.
        const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

        const st = ScrollTrigger.create({
          animation: tl,
          trigger: wrap,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: touch ? 0.3 : 0.8,
          invalidateOnRefresh: true,
          onRefresh: () => {
            measure();
            paint(-(gsap.getProperty(trackEl, "x") as number), section.clientWidth);
          },
          onUpdate: (self) => {
            if (!skewTo) return;
            skewTo(gsap.utils.clamp(-4, 4, self.getVelocity() / -450));
            settle.restart(true);
          },
        });

        // Posición de scroll de cada panel quieto (la entrada, arriba del todo).
        const yAt = (k: number) =>
          st.start + (k === 0 ? 0 : (holdAt[k] + PACE.dwell / 2) / tl.duration()) * (st.end - st.start);
        const nearest = () => {
          let best = 0;
          panels.forEach((_, k) => {
            if (Math.abs(yAt(k) - window.scrollY) < Math.abs(yAt(best) - window.scrollY)) best = k;
          });
          return best;
        };

        // ── Táctil: un deslizamiento = un panel ──
        // En el móvil se desliza con fuerza y la inercia pasaba caja y media.
        // Mientras la sección está fijada, el dedo no mueve la página: al
        // soltar, si se ha arrastrado lo bastante (en vertical o en
        // horizontal), se va suave al panel siguiente o al anterior, sea cual
        // sea la fuerza. Solo al bajar desde el cierre el scroll es el normal
        // (para seguir hasta el pie); y desde ahí, mientras la sección aún
        // asoma, deslizar hacia abajo vuelve al cierre.
        // iOS decide en el PRIMER touchmove si el gesto hace scroll nativo: si
        // ese no se cancela, los siguientes ya no se pueden cancelar (y el
        // scroll nativo y el deslizamiento se pisaban). Por eso se decide y se
        // cancela en el primer movimiento, sin umbral.
        const last = panels.length - 1;
        let current = nearest();
        let moving: gsap.core.Tween | null = null;
        const glide = (k: number, duration = 0.9) => {
          current = gsap.utils.clamp(0, last, k);
          const target = Math.round(yAt(current));
          const proxy = { y: window.scrollY };
          moving?.kill();
          moving = gsap.to(proxy, {
            y: target,
            duration,
            ease: "power2.inOut",
            onUpdate: () => window.scrollTo(0, proxy.y),
            onComplete: () => {
              moving = null;
            },
          });
        };
        const cleanups: (() => void)[] = [];
        if (touch) {
          let startX = 0;
          let startY = 0;
          // «in»: sección fijada; «tail»: ya pasada pero aún asoma (o el pie justo debajo).
          let zone: "in" | "tail" | null = null;
          let mode: "own" | "native" | null = null;
          const where = () => {
            const y = window.scrollY;
            if (y >= st.start - 2 && y <= st.end + 2) return "in";
            if (y > st.end && y < st.end + section.offsetHeight) return "tail";
            return null;
          };
          // Cesta, menú, editor…: sus propios scrolls.
          const outside = (e: TouchEvent) =>
            !(e.target instanceof Element) || !!e.target.closest("[data-lenis-prevent], [role=dialog]");
          const onStart = (e: TouchEvent) => {
            zone = where();
            mode = e.touches.length > 1 || outside(e) || !zone ? "native" : null;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            // Si no hay un deslizamiento en marcha, el panel es el que se ve.
            if (!moving && zone === "in") current = nearest();
          };
          const onMove = (e: TouchEvent) => {
            if (mode === "native") return;
            if (mode === null) {
              const dy = startY - e.touches[0].clientY;
              const dx = startX - e.touches[0].clientX;
              if (dx === 0 && dy === 0) return;
              const horizontal = Math.abs(dx) > Math.abs(dy);
              const forward = (horizontal ? dx : dy) > 0;
              if (zone === "tail") {
                // Pasado el cierre: solo «volver» (dedo hacia abajo) es nuestro.
                mode = !horizontal && !forward ? "own" : "native";
              } else {
                // En el cierre, bajar sigue hasta el pie con el scroll normal.
                const onLast = current === last && window.scrollY >= yAt(last) - 2;
                mode = !horizontal && forward && onLast && !moving ? "native" : "own";
              }
              if (mode === "native") return;
            }
            if (e.cancelable) e.preventDefault();
          };
          const onEnd = (e: TouchEvent) => {
            if (mode !== "own") return;
            mode = null;
            const dy = startY - e.changedTouches[0].clientY;
            const dx = startX - e.changedTouches[0].clientX;
            const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
            if (zone === "tail") {
              if (d < -30) glide(last);
              return;
            }
            // Arrastre corto: se queda (y si estaba a medias, se recoloca).
            glide(Math.abs(d) < 30 ? current : current + Math.sign(d));
          };
          // Si se para a medias entre dos paneles con el scroll normal, se
          // recoloca en el más cercano.
          const onScrollEnd = () => {
            if (moving || mode !== null || where() !== "in" || window.scrollY > st.end - 2) return;
            const k = nearest();
            if (Math.abs(yAt(k) - window.scrollY) > 4) glide(k, 0.6);
            else current = k;
          };
          window.addEventListener("touchstart", onStart, { passive: true });
          window.addEventListener("touchmove", onMove, { passive: false });
          window.addEventListener("touchend", onEnd, { passive: true });
          window.addEventListener("touchcancel", onEnd, { passive: true });
          ScrollTrigger.addEventListener("scrollEnd", onScrollEnd);
          cleanups.push(() => {
            window.removeEventListener("touchstart", onStart);
            window.removeEventListener("touchmove", onMove);
            window.removeEventListener("touchend", onEnd);
            window.removeEventListener("touchcancel", onEnd);
            ScrollTrigger.removeEventListener("scrollEnd", onScrollEnd);
            moving?.kill();
          });
        }

        goTo.current = (i) => {
          const k = panels.indexOf(boxPanels[i]);
          if (touch) return glide(k, 1.1);
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(yAt(k), { duration: 1.4 });
          else window.scrollTo({ top: yAt(k), behavior: "smooth" });
        };

        paint(0, section.clientWidth);
        return () => {
          cleanups.forEach((fn) => fn());
          ScrollTrigger.removeEventListener("refreshInit", size);
          wrap.style.height = "";
          wrap.style.backgroundColor = "";
          section.style.backgroundColor = "";
        };
      };

      const setup = contextSafe!(() => {
        // La entrada se ve nada más cargar: entra sin esperar al scroll (con
        // data-reveal, lo que queda abajo del todo en un móvil no salía hasta
        // bajar un poco). El titular entra línea a línea con data-split.
        if (!reduce && !editing)
          gsap.from(section.querySelectorAll("[data-intro-in]"), {
            y: 30,
            opacity: 0,
            duration: 1.1,
            stagger: 0.12,
            delay: 0.1,
            ease: "power3.out",
          });
        // En móvil, que la barra del navegador al aparecer/desaparecer no rehaga todo.
        ScrollTrigger.config({ ignoreMobileResize: true });
        const mm = gsap.matchMedia();
        // Se rehace al cruzar el ancho de escritorio (cambia la maqueta de los paneles).
        mm.add("(min-width: 768px)", () => (reduce ? native() : pinned(false)));
        mm.add("(max-width: 767.98px)", () => (reduce ? native() : pinned(true)));
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });

      // Sin telón encima: esperar a que la web se vea.
      return onSiteReady(setup);
    },
    { scope: root, dependencies: [boxes.length] },
  );

  const start = (e: React.MouseEvent) => {
    // En el modo edición, pulsar el texto del botón es para editarlo.
    if ((e.target as Element).closest("[data-txt]")) return;
    goTo.current(0);
  };

  return (
    <div ref={outer} className="relative">
    <section
      ref={root}
      aria-labelledby="regalos-titulo"
      className="relative h-svh min-h-[560px] snap-x snap-mandatory overflow-x-auto overflow-y-hidden bg-crema [scrollbar-width:none]"
    >
      <div ref={track} className="relative flex h-full w-max">
        <Intro onStart={boxes.length > 0 ? start : undefined} />
        {boxes.map((box, i) => (
          <BoxPanel key={box.slug} box={box} index={i} onFocus={() => goTo.current(i)} />
        ))}
        <Outro />
      </div>

      {/* Sobre las cajas: contador, progreso y nombres (escritorio ancho) o puntos. */}
      {boxes.length > 0 && (
        <div
          ref={bar}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 opacity-0 transition-opacity duration-500 data-[on]:pointer-events-auto data-[on]:opacity-100"
        >
          <div className="mx-5 flex h-14 items-center gap-4 border-t border-tinta/15 md:mx-[7vw] md:h-20 md:gap-6">
            <p className="cifra flex items-baseline gap-1.5 overflow-hidden text-[13px]">
              <span key={active} className="inline-block animate-[cifra_500ms_var(--ease-salida)] text-[20px] font-medium md:text-[22px]">
                {pad(active + 1)}
              </span>
              <span className="text-tinta-suave">/ {pad(boxes.length)}</span>
            </p>
            <span aria-hidden className="relative h-px flex-1 bg-tinta/15">
              <span ref={fill} className="absolute inset-0 origin-left bg-tinta" style={{ scale: "0 1" }} />
            </span>
            <ul className="hidden items-center gap-6 lg:flex">
              {boxes.map((box, i) => (
                <li key={box.slug}>
                  <button
                    type="button"
                    onClick={() => goTo.current(i)}
                    aria-current={i === active || undefined}
                    className={`rotulo text-[11px] underline-offset-[6px] transition-opacity duration-300 ${
                      i === active ? "underline opacity-100" : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    {box.name}
                  </button>
                </li>
              ))}
            </ul>
            <div className="-mr-1.5 flex lg:hidden">
              {boxes.map((box, i) => (
                <button
                  key={box.slug}
                  type="button"
                  aria-label={`Ver ${box.name}`}
                  aria-current={i === active || undefined}
                  onClick={() => goTo.current(i)}
                  className="grid size-10 place-items-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-[width,background-color] duration-500 ease-[var(--ease-salida)] ${
                      i === active ? "w-6 bg-tinta" : "w-1.5 bg-tinta/30"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
    </div>
  );
}

/** Velo claro arriba de una foto a sangre: la cabecera (en tinta) se lee encima. */
function HeaderVeil({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-papel/60 to-transparent ${className}`} />;
}

function Intro({ onStart }: { onStart?: (e: React.MouseEvent) => void }) {
  return (
    <div data-panel className="relative flex h-full w-screen shrink-0 snap-start flex-col md:grid md:grid-cols-[44vw_minmax(0,1fr)]">
      {/* Foto de alto a alto a la izquierda (en móvil, arriba: ocupa lo que deja el texto) */}
      <div className="relative min-h-[28%] flex-1 overflow-hidden bg-kraft md:h-full md:flex-none">
        <div data-intro-img className="absolute inset-y-0 -inset-x-[8%]">
          <SiteImg k="regalos.intro" sizes="(min-width: 768px) 50vw, 100vw" priority />
        </div>
        <HeaderVeil />
      </div>

      <div className="flex shrink-0 flex-col justify-center gap-4 px-5 pb-8 pt-6 md:gap-7 md:px-[6vw] md:py-24">
        <p data-intro-in className="pastilla w-fit">
          <Txt k="regalos.etiqueta" />
        </p>
        <h1 id="regalos-titulo" data-split className="titular text-[clamp(36px,10vw,56px)] leading-[0.92] md:text-[clamp(56px,5.6vw,108px)]">
          <Txt k="regalos.titulo" />
        </h1>
        <p data-intro-in className="max-w-[46ch] text-[15px] leading-relaxed text-tinta-suave md:text-[17px]">
          <Txt k="regalos.texto" />
        </p>
        {onStart && (
          <button type="button" data-intro-in onClick={onStart} className="rotulo flex w-fit items-center gap-3 text-[11px]">
            <span>
              <Txt k="regalos.pista" />
            </span>
            <span className="circulo circulo-tinta size-10">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4 animate-[empuja_1.8s_ease-in-out_infinite]" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

function BoxPanel({ box, index, onFocus }: { box: BoxTypeDetail; index: number; onFocus: () => void }) {
  const href = `/cajas/${box.slug}`;
  const tint = BOX_TINTS[box.tint].color;
  return (
    <article
      data-panel
      data-box-panel
      data-tint={tint}
      aria-labelledby={`caja-${box.slug}`}
      // Al llegar con el teclado a una caja que está fuera de la vista, la pista va hasta ella.
      onFocus={onFocus}
      className="relative flex h-full w-screen shrink-0 snap-start flex-col px-5 pb-16 pt-[4.5rem] md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:gap-[5vw] md:px-[7vw] md:pb-24 md:pt-24"
    >
      {/* Número grande, asomando por detrás de la foto */}
      <span
        data-num
        aria-hidden
        className="cursiva pointer-events-none absolute left-[2vw] top-[4%] hidden select-none text-[clamp(180px,19vw,320px)] leading-none text-tinta/[0.08] md:block"
      >
        {pad(index + 1)}
      </span>

      {/* Foto */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        data-skew
        // En móvil, la foto ocupa lo que dejan los datos.
        className="group relative z-10 block max-h-[48svh] min-h-[140px] flex-1 md:max-h-none md:min-h-0 md:flex-none md:justify-self-center"
      >
        <div
          data-frame
          style={{ backgroundColor: tint }}
          className="relative h-full w-full overflow-hidden rounded-[var(--radius-tarjeta)] shadow-[0_40px_80px_-40px_rgb(60_40_10/0.5)] md:aspect-[4/5] md:h-[min(64svh,680px)] md:w-auto"
        >
          <div data-frame-img className="absolute inset-y-0 -inset-x-[10%]">
            {box.imageUrl ? (
              <Image
                src={box.imageUrl}
                alt=""
                fill
                sizes="(min-width: 768px) 42vw, 100vw"
                priority={index === 0}
                className="object-cover transition-[scale] duration-[1200ms] ease-[var(--ease-salida)] group-hover:scale-[1.04]"
              />
            ) : (
              <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/4 text-tinta/30" />
            )}
          </div>
          {box.isOffer && <span className="pastilla absolute left-3 top-3 border-tinta bg-tinta text-papel md:left-4 md:top-4">Oferta</span>}
        </div>
      </Link>

      {/* Datos */}
      <div className="relative mt-4 flex shrink-0 flex-col gap-2.5 md:mt-0 md:grid md:gap-5">
        <div data-in className="flex flex-wrap items-center gap-2">
          <span className="cifra text-[12px] text-tinta-suave">{pad(index + 1)}</span>
          {box.occasion && <span className="pastilla">{box.occasion}</span>}
        </div>
        <h2 id={`caja-${box.slug}`} data-name className="titular text-[clamp(30px,8.6vw,40px)] leading-[0.92] md:text-[clamp(40px,4.4vw,78px)]">
          <Link href={href} className="transition-opacity hover:opacity-70">
            {box.name}
          </Link>
        </h2>
        {box.tagline && (
          <p
            data-in
            className="cursiva line-clamp-2 max-w-[32ch] text-[17px] leading-tight md:line-clamp-none md:text-[clamp(22px,1.9vw,30px)] [@media(max-width:767.98px)_and_(max-height:700px)]:hidden"
          >
            {box.tagline}
          </p>
        )}
        {box.description && (
          <p
            data-in
            className="line-clamp-3 hidden max-w-[56ch] text-[15px] leading-relaxed text-tinta-suave [@media(min-width:768px)_and_(min-height:860px)]:block"
          >
            {box.description}
          </p>
        )}

        {box.components.length > 0 && (
          <div data-in>
            <p className="rotulo text-[10px] text-tinta-suave md:text-[11px]">
              <Txt k="regalos.contenido" />
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5 md:mt-3 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-0">
              {box.components.map((c, j) => (
                <li
                  key={c.id}
                  data-row
                  className="rounded-full border border-tinta/20 px-2.5 py-0.5 text-[12px] md:flex md:items-baseline md:gap-3 md:rounded-none md:border-0 md:border-t md:border-tinta/15 md:px-0 md:py-2 md:text-[15px]"
                >
                  <span className="cifra hidden text-[11px] text-tinta-suave md:inline">{pad(j + 1)}</span>
                  <span>
                    {c.name}
                    {c.options.length > 0 && (
                      <span className="text-[11px] text-tinta-suave md:text-[13px]">
                        {" · "}
                        <Txt k="regalos.elegir" />
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {box.personalizationEnabled && (
          <p data-in className="hidden items-center gap-2 text-[13px] text-tinta-suave md:flex">
            <Sparkles aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
            <span>
              <Txt k="regalos.personalizar" />
            </span>
          </p>
        )}

        <div data-in className="mt-1 flex items-center justify-between gap-x-4 gap-y-3 border-t border-tinta/25 pt-3 md:flex-wrap md:items-end md:gap-x-6 md:pt-5">
          <div className="min-w-0">
            <p className="cifra text-[24px] font-medium leading-none md:text-[clamp(30px,2.6vw,42px)]">
              {box.price === null ? "Próximamente" : formatEuros(box.price)}
            </p>
            <p className="mt-1.5 text-[12px] text-tinta-suave md:mt-2 md:text-[13px]">{availability(box)}</p>
          </div>
          <Link href={href} className="pildora pildora-tinta shrink-0 pl-5 max-md:min-h-11 max-md:text-[11px] md:min-w-[230px] md:pl-7">
            <span className="pildora-texto">
              <Txt k="regalos.boton" />
            </span>
            <span className="circulo circulo-papel max-md:size-8">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function Outro() {
  return (
    <div data-panel className="relative flex h-full w-screen shrink-0 snap-start flex-col md:grid md:grid-cols-[minmax(0,1fr)_46vw]">
      {/* Foto de alto a alto a la derecha (en móvil, arriba) */}
      <div data-out-frame className="relative min-h-[28%] flex-1 overflow-hidden bg-kraft md:order-2 md:h-full md:flex-none">
        <div data-out-img className="absolute inset-0">
          <SiteImg
            k="regalos.crea"
            sizes="(min-width: 768px) 46vw, 100vw"
            fallback={<Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-1/4 text-cordel" />}
          />
        </div>
        <HeaderVeil className="md:hidden" />
      </div>
      <div className="flex shrink-0 flex-col justify-center gap-4 px-5 pb-8 pt-6 md:order-1 md:gap-7 md:px-[7vw]">
        <h2 data-in className="titular text-[clamp(36px,10vw,56px)] leading-[0.92] md:text-[clamp(48px,5.4vw,96px)]">
          <Txt k="regalos.crea.titulo" />
        </h2>
        <p data-in className="max-w-[40ch] text-[15px] leading-relaxed text-tinta-suave md:text-[17px]">
          <Txt k="regalos.crea.texto" />
        </p>
        <Link data-in href="/regalos/crea" className="pildora pildora-avellana w-full md:w-auto md:min-w-[260px]">
          <span className="pildora-texto">
            <Txt k="regalos.crea.boton" />
          </span>
          <span className="circulo circulo-papel">
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}

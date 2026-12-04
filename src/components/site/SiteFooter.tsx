import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";
import { Parallax } from "@/components/motion/Parallax";
import { Drift } from "@/components/motion/Drift";
import { SiteImg } from "./SiteImg";
import { Wordmark } from "./Wordmark";
import { Txt } from "@/components/edit/SiteContent";

const INSTAGRAM = "https://www.instagram.com/sweetsecret.atelier";
const INSTAGRAM_HANDLE = "@sweetsecret.atelier";

// Pie (estructura de la referencia): una foto grande a sangre y, montada sobre
// su mitad inferior, una tarjeta oscura pegada al margen derecho que sube
// bastante más rápido que la página (Instagram en lugar del boletín). Debajo, a
// la izquierda, las columnas de enlaces; y al final, el logo, la frase y el ©.
// En escritorio todo crece con el ancho de la pantalla, como en la referencia.
export async function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-papel">
      <div className="relative h-[62vh] min-h-80 overflow-hidden bg-kraft md:h-[64svh] md:max-h-[860px] md:min-h-[440px]">
        <Parallax amount={10} className="absolute inset-0">
          <SiteImg k="footer" sizes="100vw" />
        </Parallax>
      </div>

      <div className="contenedor relative">
        {/* La tarjeta: en escritorio se monta sobre la foto; en móvil, debajo y solapada. */}
        <div className="relative z-10 -mt-28 md:absolute md:right-[var(--margen)] md:top-0 md:mt-0 md:w-[calc(var(--fit)*38)] md:-translate-y-[58%]">
          {/* Medido en la referencia: se adelanta ~0,2 px por cada píxel de scroll. */}
          <Drift speed={0.21} mobileSpeed={0.08}>
            <div className="grid justify-items-center bg-tinta px-6 pb-10 pt-12 text-center text-papel md:px-[calc(var(--fit)*3.4)] md:pb-[calc(var(--fit)*3.4)] md:pt-[calc(var(--fit)*4.4)]">
              {/* El logo, en crema, encima del titular */}
              <div className="mb-8 md:mb-[calc(var(--fit)*2.4)] [&_[data-wordmark]]:text-papel">
                <Wordmark size="tarjeta" center />
              </div>
              <h2 className="titular text-[40px] leading-[0.92] md:text-[clamp(44px,calc(var(--fit)*4.1),104px)]">
                <Txt k="pie.instagram.titulo" />
              </h2>
              <p className="mt-5 max-w-[30ch] text-[14px] text-papel/70 md:text-[clamp(14px,calc(var(--fit)*1.05),20px)]">
                <Txt k="pie.instagram.texto" />
              </p>

              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-9 grid w-full justify-items-center gap-8"
              >
                <span className="flex h-12 w-full items-center rounded-full border border-papel/45 px-5 text-left text-[12px] font-medium uppercase tracking-[0.06em] text-papel/85 transition-colors group-hover:border-papel md:h-[clamp(48px,calc(var(--fit)*3.6),68px)] md:px-[calc(var(--fit)*1.6)] md:text-[clamp(12px,calc(var(--fit)*0.9),17px)]">
                  {INSTAGRAM_HANDLE}
                </span>
                <span className="grid justify-items-center gap-3">
                  <span className="grid size-[72px] place-items-center rounded-full bg-papel/25 md:size-[clamp(72px,calc(var(--fit)*5.4),104px)] transition-[scale,background-color] duration-500 ease-[var(--ease-salida)] group-hover:scale-110 group-hover:bg-papel group-hover:text-tinta">
                    <ArrowUpRight aria-hidden strokeWidth={1} className="size-7" />
                  </span>
                  <span className="rotulo underline underline-offset-4 md:text-[clamp(11px,calc(var(--fit)*0.85),16px)]">Seguir</span>
                </span>
              </a>

              <p className="mt-10 w-full border-t border-papel/25 pt-8 text-[12px] text-papel/55 md:text-[clamp(12px,calc(var(--fit)*0.9),17px)]">
                <Txt k="pie.instagram.nota" />
              </p>
            </div>
          </Drift>
        </div>

        {/* Columnas: a la izquierda, en el hueco que deja la tarjeta. */}
        <div className="grid gap-10 pt-14 text-[15px] md:w-[calc(100%-calc(var(--fit)*38)-4vw)] md:grid-cols-3 md:gap-[calc(var(--fit)*3)] md:pt-[calc(var(--fit)*4)] md:text-[clamp(16px,calc(var(--fit)*1.2),23px)] [&_.rotulo]:text-[11px] md:[&_.rotulo]:text-[clamp(11px,calc(var(--fit)*0.85),16px)]">
          <nav aria-label="Pie" className="grid content-start gap-3 md:gap-[calc(var(--fit)*0.9)]">
            <p className="rotulo mb-1 text-tinta-suave">Explora</p>
            <Link href="/productos" className="w-fit hover:opacity-60">Productos</Link>
            <Link href="/regalos" className="w-fit hover:opacity-60">Regalos</Link>
            <Link href="/regalos/crea" className="w-fit hover:opacity-60">Crea tu regalo</Link>
            <Link href="/login" className="w-fit hover:opacity-60">Entrar o crear cuenta</Link>
            <Link href="/pedidos" className="w-fit hover:opacity-60">Mis pedidos</Link>
          </nav>
          <div className="grid content-start gap-3 md:gap-[calc(var(--fit)*0.9)]">
            <p className="rotulo mb-1 text-tinta-suave">Síguenos</p>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="w-fit hover:opacity-60">
              Instagram
            </a>
          </div>
          <div className="grid content-start gap-3 md:gap-[calc(var(--fit)*0.9)]">
            <p className="rotulo mb-1 text-tinta-suave">Envíos</p>
            <p>A toda España</p>
            <p className="text-tinta-suave">
              <span className="cifra">{formatEuros(SHIPPING_COST)}</span>, gratis desde{" "}
              <span className="cifra">{formatEuros(FREE_SHIPPING_THRESHOLD)}</span>
            </p>
          </div>
        </div>

        <div className="mt-20 flex flex-wrap items-end justify-between gap-6 pb-10 md:mt-[calc(var(--fit)*6)] md:pb-[calc(var(--fit)*2.8)]">
          <div className="grid gap-4">
            <Wordmark size="pie" />
            <p className="text-[12px] leading-snug text-tinta-suave">
              <Txt k="pie.lema" />
            </p>
            <p className="cifra text-[12px]">© {year} Sweet Secret Atelier. Todos los derechos reservados.</p>
          </div>
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12px] text-tinta-suave underline underline-offset-4 hover:text-tinta"
          >
            {INSTAGRAM_HANDLE}
          </a>
        </div>
      </div>
    </footer>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatEuros } from "@/lib/format";
import { ScrollImage } from "@/components/motion/ScrollImage";
import { SiteImg } from "@/components/site/SiteImg";
import { Carousel } from "@/components/site/Carousel";
import { Txt } from "@/components/edit/SiteContent";

export interface HomeBox {
  slug: string;
  name: string;
  tagline: string | null;
  imageUrl: string | null;
  price: number | null;
  available: "stock" | "encargo" | "agotada";
}

const AVAILABILITY = { stock: "En stock", encargo: "Por encargo", agotada: "Agotada" } as const;

// Tercera sección, como las colecciones de la referencia: el titular centrado
// y debajo una fila a pantalla completa, con la foto a sangre ocupando media
// pantalla de alto a alto (se abre y se mueve con el scroll) y, al otro lado,
// el título y un carrusel de tarjetas grandes que entran deslizándose.
export function NuestrasCajas({ boxes }: { boxes: HomeBox[] }) {
  return (
    <section aria-labelledby="nuestras-cajas" className="pt-20 md:pt-[clamp(40px,6svh,112px)]">
      <div className="contenedor">
        <div className="relative grid justify-items-center border-t border-cordel/50 pt-14 text-center md:pt-[clamp(32px,5svh,80px)]">
          <h2 id="nuestras-cajas" data-split className="titular text-[clamp(40px,min(5.4vw,8svh),80px)]">
            <Txt k="home.cajas.titulo" />
          </h2>
          <ArrowRight aria-hidden strokeWidth={1} className="absolute bottom-2 right-0 hidden size-5 rotate-90 md:block" />
        </div>
      </div>

      <div className="mt-2 grid md:mt-[clamp(24px,4svh,80px)] md:h-[80svh] md:min-h-[540px] md:grid-cols-2">
        <ScrollImage className="relative hidden bg-kraft md:block md:h-full">
          <SiteImg k="home.cajas" sizes="(min-width: 768px) 50vw, 100vw" />
        </ScrollImage>

        <div className="grid min-w-0 content-center gap-6 py-6 md:gap-[clamp(16px,3.4svh,40px)] md:py-[clamp(24px,5svh,64px)]">
          <div className="hidden items-end justify-between gap-4 px-4 md:flex md:px-12 lg:px-16">
            <h3 data-split className="titular text-[38px] md:text-[clamp(36px,calc(var(--fit)*3.6),56px)]">
              <Txt k="home.cajas.subtitulo" />
            </h3>
            <Link href="/regalos" aria-label="Ver todos los regalos" className="mb-1">
              <span className="circulo circulo-tinta md:size-13">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
          </div>

          <Carousel label="Cajas de regalo" centered gutter={false} className="pl-4 scroll-pl-4 md:pl-12 md:scroll-pl-12 lg:pl-16 lg:scroll-pl-16">
            {boxes.map((box, i) => (
              <BoxCard key={box.slug} box={box} index={i} />
            ))}
          </Carousel>

          <p data-reveal className="rotulo max-w-[52ch] px-[12vw] text-center text-[11px] text-tinta-suave md:px-12 md:text-left lg:px-16">
            <Txt k="home.cajas.nota" />
          </p>
          <Link href="/regalos" className="pildora pildora-tinta mx-[12vw] md:hidden">
            <span className="pildora-texto">
              <Txt k="home.cajas.boton" />
            </span>
            <span className="circulo circulo-papel">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function BoxCard({ box, index }: { box: HomeBox; index: number }) {
  // El envoltorio es la pieza del carrusel (imán y foco en móvil); el enlace
  // de dentro lleva la animación de entrada, para que no se pisen.
  return (
    <div className="w-[76vw] max-w-[340px] shrink-0 snap-start md:w-[min(22vw,28svh)] md:min-w-[210px]">
      <Link
        href={`/cajas/${box.slug}`}
        data-reveal="right"
        data-delay={index * 0.12}
        className="group relative flex h-full flex-col rounded-[var(--radius-tarjeta)] bg-papel p-3 shadow-[0_24px_50px_-30px_rgb(60_40_10/0.45)] transition-[translate,box-shadow] duration-500 ease-[var(--ease-salida)] hover:-translate-y-1.5 hover:shadow-[0_34px_60px_-28px_rgb(60_40_10/0.55)]"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-cajas">
          {box.imageUrl && (
            <Image
              src={box.imageUrl}
              alt=""
              fill
              sizes="(min-width: 768px) 22vw, 76vw"
              className="object-cover transition-[scale,rotate] duration-700 ease-[var(--ease-salida)] group-hover:rotate-[-2deg] group-hover:scale-[1.08]"
            />
          )}
          <span className="pastilla pastilla-llena absolute left-3 top-3">{AVAILABILITY[box.available]}</span>
          <span className="circulo circulo-papel absolute right-3 top-3 size-8 opacity-90 transition-[opacity,rotate] duration-500 group-hover:rotate-45 group-hover:opacity-100">
            <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-4" />
          </span>
        </div>
        <div className="flex items-end justify-between gap-3 px-1 pb-1 pt-4">
          <div className="min-w-0">
            <p className="titular truncate text-[17px] md:text-[19px]">{box.name}</p>
            {box.tagline && <p className="mt-1 line-clamp-1 text-[13px] text-tinta-suave">{box.tagline}</p>}
          </div>
          <p className="cifra shrink-0 text-[15px] font-medium">{box.price === null ? "Próximamente" : formatEuros(box.price)}</p>
        </div>
      </Link>
    </div>
  );
}

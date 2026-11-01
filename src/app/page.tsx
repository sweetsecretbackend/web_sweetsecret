import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { formatEuros } from "@/lib/format";
import { PRODUCT_CATEGORIES } from "@/lib/catalog";
import { getSiteImages } from "@/lib/site-images";
import { SiteImg } from "@/components/site/SiteImg";

export default async function HomePage() {
  const [boxes, images] = await Promise.all([
    db.boxType.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        price: true,
        stock: true,
        allowBackorder: true,
        imageUrl: true,
        _count: { select: { components: true } },
      },
    }),
    getSiteImages(),
  ]);

  return (
    <>
      <h1 className="sr-only">Sweet Secret: productos y regalos</h1>

      <div className="muro md:grid-cols-12">
        {/* Panel de productos sueltos */}
        <section aria-labelledby="t-productos" className="muro md:col-span-6 md:grid-cols-3 md:grid-rows-[minmax(300px,1.25fr)_minmax(220px,1fr)]">
          <Link
            href="/productos"
            className="pieza pieza-miel pieza-enlace flex min-h-56 flex-col justify-end p-6 md:col-span-3 md:p-9"
          >
            <h2 id="t-productos" className="max-w-[11ch] text-[44px] leading-[1.02] md:text-[clamp(48px,4.6vw,68px)]">
              Pequeños caprichos, de uno en uno.
            </h2>
            <p className="mt-4 flex items-center gap-2 text-[15px] font-semibold">
              Ver productos <ArrowRight aria-hidden className="size-4" />
            </p>
          </Link>

          {PRODUCT_CATEGORIES.map((cat) => {
            const photo = images[`categoria.${cat.slug}`];
            return (
            <Link
              key={cat.slug}
              href={`/productos/${cat.slug}`}
              className={`pieza pieza-estano pieza-enlace grid md:min-h-0 ${photo ? "min-h-56 grid-rows-[1fr_auto]" : "min-h-24 grid-rows-[auto_1fr]"}`}
            >
              {/* Foto de la categoría (la sube la admin) o, si aún no hay, una franja de cenefa. */}
              {photo ? (
                <div className="relative min-h-32 overflow-hidden">
                  <SiteImg image={photo} sizes="(min-width: 768px) 16vw, 100vw" />
                </div>
              ) : (
                <div aria-hidden className="motivo h-3 md:h-6" />
              )}
              <div className="flex items-end justify-between gap-3 p-5">
                <h3 className="text-2xl leading-tight">{cat.name}</h3>
                <ArrowRight aria-hidden className="size-5 shrink-0 md:hidden" />
              </div>
            </Link>
            );
          })}
        </section>

        {/* Panel de regalos */}
        <section aria-labelledby="t-regalos" className="muro md:col-span-6 md:grid-cols-3 md:grid-rows-[minmax(300px,1.25fr)_minmax(220px,1fr)]">
          <Link
            href="/regalos"
            className="pieza pieza-naranja pieza-enlace flex min-h-56 flex-col justify-end p-6 md:col-span-3 md:p-9"
          >
            <h2 id="t-regalos" className="max-w-[13ch] text-[44px] leading-[1.02] md:text-[clamp(48px,4.6vw,68px)]">
              Una caja pensada, o la tuya pieza a pieza.
            </h2>
            <p className="mt-4 flex items-center gap-2 text-[15px] font-semibold">
              Ver regalos <ArrowRight aria-hidden className="size-4" />
            </p>
          </Link>

          {boxes.map((box) => {
            const hasContent = box._count.components > 0;
            const availability =
              box.stock > 0 ? "En stock" : box.allowBackorder ? "Por encargo" : "Agotada";
            return (
              <Link
                key={box.id}
                href={`/cajas/${box.slug}`}
                className="pieza pieza-estano pieza-enlace grid min-h-40 grid-rows-[1fr_auto] md:min-h-0"
              >
                {box.imageUrl ? (
                  <div className="relative min-h-40 md:min-h-24">
                    <Image
                      src={box.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 16vw, 100vw"
                      className="foto-pieza object-cover"
                    />
                  </div>
                ) : (
                  <div aria-hidden className="motivo h-3 md:h-6" />
                )}
                <div className="grid content-end gap-1 p-5 md:h-[156px]">
                  <h3 className="text-2xl leading-tight">{box.name}</h3>
                  {box.tagline && <p className="text-[13px] leading-snug text-tinta-suave">{box.tagline}</p>}
                  <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13px] font-semibold">
                    <span className="cifra text-[15px]">
                      {box.price === null ? "Precio próximamente" : formatEuros(Number(box.price))}
                    </span>
                    <span className="text-naranja">{hasContent ? availability : "Contenido muy pronto"}</span>
                  </p>
                </div>
              </Link>
            );
          })}

          {/* Si aún no hay cajas, el hueco se ve como piezas sin esmaltar. */}
          {boxes.length < 3 &&
            Array.from({ length: 3 - boxes.length }, (_, i) => (
              <div
                key={`vacia-${i}`}
                className="pieza pieza-bizcocho hidden items-end p-5 text-[13px] font-semibold md:flex"
              >
                {boxes.length === 0 && i === 0 ? "Cajas muy pronto" : ""}
              </div>
            ))}
          {boxes.length === 0 && (
            <p className="pieza pieza-bizcocho p-5 text-[15px] font-semibold md:hidden">Cajas muy pronto</p>
          )}
        </section>
      </div>

      {/* Zócalo: crea tu regalo, pieza a pieza */}
      <section aria-labelledby="t-crea" className="muro grid-cols-4 md:grid-cols-12">
        <Link
          href="/regalos/crea"
          className="pieza pieza-cobre pieza-enlace col-span-4 flex min-h-20 items-center justify-between gap-4 px-6 md:col-span-4"
        >
          <span>
            <span id="t-crea" className="block font-display text-[26px] leading-tight">Crea tu regalo</span>
            <span className="text-[14px] opacity-90">Elige productos y añade la presentación.</span>
          </span>
          <ArrowRight aria-hidden className="size-6 shrink-0" />
        </Link>
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            aria-hidden
            className={`pieza pieza-bizcocho min-h-16 ${i >= 4 ? "hidden md:block" : ""}`}
          />
        ))}
      </section>
    </>
  );
}

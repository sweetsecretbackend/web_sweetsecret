import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PRODUCT_INCLUDE, serializeProduct } from "@/lib/serialize";
import { CurtainRelease } from "@/components/ficha/CurtainRelease";
import { ProductPanel } from "@/components/ficha/ProductPanel";
import { ProductDetails } from "@/components/ficha/ProductDetails";
import { CurvedArrow } from "@/components/ficha/CurvedArrow";
import { Carousel } from "@/components/site/Carousel";
import { ProductCard } from "@/components/tienda/ProductCard";
import { CardsEntrance } from "@/components/tienda/CardsEntrance";
import { Txt } from "@/components/edit/SiteContent";

async function getProduct(id: string) {
  // Un id que no es UUID no existe: evita un error de Postgres al consultar.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const row = await db.product.findUnique({ where: { id }, include: PRODUCT_INCLUDE });
  return row && row.isActive ? serializeProduct(row) : null;
}

export async function generateMetadata({ params }: PageProps<"/productos/[categoria]/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  return { title: product ? `${product.name} · Sweet Secret` : "Sweet Secret" };
}

// Ficha de producto (estructura de la referencia): a la izquierda la foto
// sobre crema; a la derecha, un bloque blanco de esquinas rectas pegado al
// borde de la pantalla, de arriba abajo, con el panel de compra. Una flecha
// curva sale de la foto hacia la descripción. Debajo, el detalle y otros
// productos de la misma categoría.
export default async function ProductPage({ params }: PageProps<"/productos/[categoria]/[id]">) {
  const { categoria, id } = await params;
  const product = await getProduct(id);
  if (!product || product.category.slug !== categoria) notFound();

  const related = (
    await db.product.findMany({
      where: { isActive: true, id: { not: product.id }, category: { slug: categoria } },
      include: PRODUCT_INCLUDE,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    })
  ).map(serializeProduct);
  const soldOut = product.stock === 0;

  return (
    <div className="flex-1 bg-crema" style={{ "--tinte": product.category.color } as React.CSSProperties}>
      <CurtainRelease />
      <section className="relative grid md:min-h-svh md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
        <div className="relative grid min-h-[64svh] place-items-center overflow-hidden px-6 pb-12 pt-24 md:min-h-0 md:pb-16 md:pt-28">
          <div
            data-foto
            data-reveal="fade"
            data-delay="0.35"
            className="sombra-tinte sombra-tinte-alta relative aspect-[4/5] w-[70%] max-w-[460px] overflow-hidden bg-white md:w-[64%] md:max-w-[620px]"
          >
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 768px) 34vw, 70vw"
                className={`animate-[acercar_1.6s_var(--ease-salida)_both] object-cover ${soldOut ? "opacity-70 grayscale-[0.5]" : ""}`}
              />
            )}
          </div>
        </div>

        {/* Bloque de información: de arriba abajo y hasta el borde derecho. */}
        <div data-panel data-reveal="fade" data-delay="0.2" className="grid content-center bg-white px-5 pb-12 pt-10 md:px-[4.6vw] md:pb-20 md:pt-32">
          <ProductPanel product={product} />
        </div>

        {/* Flecha curva: de la foto al bloque blanco (se mide y se dibuja entre los dos). */}

        <CurvedArrow />
      </section>

      <ProductDetails product={product} categoryName={product.category.name} />

      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="contenedor grid gap-10 pb-24 md:pb-32">
          <h2 id="relacionados" data-split className="titular text-center text-[clamp(30px,3.4vw,64px)]">
            <Txt
              k="ficha.relacionados.titulo"
              vars={{ categoria: product.category.name.toLowerCase() }}
              italicClass="cursiva text-[clamp(38px,4.2vw,78px)] leading-none"
              lineClass="block"
              block
            />
          </h2>
          <CardsEntrance>
            <Carousel label={`Más de ${product.category.name}`} centered className="max-md:-mx-4">
              {related.map((p) => (
                <div key={p.id} className="w-[76vw] max-w-[340px] shrink-0 snap-start md:w-[calc((100%-3rem)/4)] md:max-w-none">
                  <ProductCard product={p} />
                </div>
              ))}
            </Carousel>
          </CardsEntrance>
        </section>
      )}
    </div>
  );
}

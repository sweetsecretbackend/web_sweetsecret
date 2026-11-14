import { db } from "@/lib/db";
import { getCategories } from "@/lib/categories";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Hero } from "@/components/home/Hero";
import { QueEncontraras } from "@/components/home/QueEncontraras";
import { NuestrasCajas, type HomeBox } from "@/components/home/NuestrasCajas";
import { CreaTuRegalo } from "@/components/home/CreaTuRegalo";

// Portada: explicar en pocos pasos qué se puede comprar.
//   1. Hero: la marca, a pantalla completa.
//   2. Qué encontrarás: productos sueltos | cajas de regalo.
//   3. Nuestras cajas: las cajas prediseñadas.
//   4. Crea tu regalo: los productos entran en la caja al hacer scroll.
export default async function HomePage() {
  const [boxes, products, categories] = await Promise.all([
    db.boxType.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      select: { slug: true, name: true, tagline: true, imageUrl: true, price: true, stock: true, allowBackorder: true },
    }),
    db.product.findMany({
      where: { isActive: true, stock: { gt: 0 }, imageUrl: { not: null } },
      orderBy: { order: "asc" },
      take: 6,
      select: { id: true, name: true, imageUrl: true },
    }),
    getCategories(),
  ]);

  const homeBoxes: HomeBox[] = boxes.map((b) => ({
    slug: b.slug,
    name: b.name,
    tagline: b.tagline,
    imageUrl: b.imageUrl,
    price: b.price === null ? null : Number(b.price),
    available: b.stock > 0 ? "stock" : b.allowBackorder ? "encargo" : "agotada",
  }));

  return (
    <div className="flex min-h-dvh flex-col bg-crema">
      <SiteHeader />
      <main>
        <Hero />
        <QueEncontraras
          productos={{ slot: "home.productos", chips: categories.map((c) => c.name) }}
          regalos={{ slot: "home.regalos", chips: [...boxes.map((b) => b.name), "Crea tu regalo"] }}
        />
        {homeBoxes.length > 0 && <NuestrasCajas boxes={homeBoxes} />}
        <CreaTuRegalo
          products={products.map((p) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl! }))}
        />
      </main>
      <SiteFooter />
    </div>
  );
}

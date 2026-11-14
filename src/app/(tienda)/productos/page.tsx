import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getCategories } from "@/lib/categories";
import { PRODUCT_INCLUDE, serializeProduct } from "@/lib/serialize";
import { TiendaHero } from "@/components/tienda/TiendaHero";
import { Tienda } from "@/components/tienda/Tienda";

export const metadata: Metadata = { title: "Productos · Sweet Secret" };

// Tienda de productos sueltos: cabecera con foto y, debajo, los filtros y una
// tanda por categoría (las que crea la admin, en su orden). La categoría
// elegida viaja en ?categoria=…
export default async function ProductosPage({ searchParams }: PageProps<"/productos">) {
  const { categoria } = await searchParams;
  const [categories, rows] = await Promise.all([
    getCategories(),
    db.product.findMany({
      where: { isActive: true },
      include: PRODUCT_INCLUDE,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);
  const initial = typeof categoria === "string" ? (categories.find((c) => c.slug === categoria)?.slug ?? null) : null;
  // Primero lo disponible; dentro, el orden que marque la admin.
  const products = rows.map(serializeProduct).sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0));

  return (
    <div className="flex-1 bg-crema">
      <TiendaHero />
      <Tienda categories={categories} products={products} initialCategory={initial} />
    </div>
  );
}

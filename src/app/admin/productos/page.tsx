import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getCategories } from "@/lib/categories";
import { ProductTable } from "@/components/admin/ProductTable";

export const metadata: Metadata = { title: "Productos" };

export default async function AdminProductsPage() {
  const [categories, rows] = await Promise.all([
    getCategories(),
    db.product.findMany({
      // El mismo orden que la tienda dentro de cada categoría.
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { variants: true } } },
    }),
  ]);

  return (
    <ProductTable
      categories={categories}
      products={rows.map((p) => ({
        id: p.id,
        name: p.name,
        tag: p.tag,
        category: p.categoryId,
        price: Number(p.price),
        stock: p.stock,
        isOffer: p.isOffer,
        isActive: p.isActive,
        imageUrl: p.imageUrl,
        variants: p._count.variants,
      }))}
    />
  );
}

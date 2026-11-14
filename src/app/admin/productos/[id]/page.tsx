import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCategories } from "@/lib/categories";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Producto" };

/** «12.5» → «12,50», como se escribe aquí. */
const priceText = (n: number) => n.toFixed(2).replace(".", ",");

export default async function EditProductPage({ params }: PageProps<"/admin/productos/[id]">) {
  const { id } = await params;
  const [categories, p] = await Promise.all([
    getCategories(),
    db.product.findUnique({ where: { id }, include: { variants: { orderBy: { order: "asc" } } } }),
  ]);
  if (!p) notFound();

  return (
    <ProductForm
      // Otra ficha, otro formulario (sin arrastrar el estado de la anterior).
      key={p.id}
      categories={categories}
      initial={{
        id: p.id,
        name: p.name,
        description: p.description ?? "",
        tag: p.tag ?? "",
        categoryId: p.categoryId,
        price: priceText(Number(p.price)),
        stock: p.stock,
        isOffer: p.isOffer,
        isActive: p.isActive,
        imageUrl: p.imageUrl,
        variants: p.variants.map((v) => ({ key: v.id, id: v.id, name: v.name })),
      }}
    />
  );
}

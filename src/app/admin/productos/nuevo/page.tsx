import type { Metadata } from "next";
import { getCategories } from "@/lib/categories";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Nuevo producto" };

// ?categoria= deja elegida la categoría (desde «Añadir» de cada grupo).
export default async function NewProductPage({ searchParams }: PageProps<"/admin/productos/nuevo">) {
  const { categoria } = await searchParams;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === categoria) ?? categories[0];

  return (
    <ProductForm
      categories={categories}
      initial={{
        name: "",
        description: "",
        tag: "",
        categoryId: category?.id ?? "",
        price: "",
        stock: 0,
        isOffer: false,
        isActive: true,
        imageUrl: null,
        variants: [],
      }}
    />
  );
}

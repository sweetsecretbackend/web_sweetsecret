import { notFound, redirect } from "next/navigation";
import { getCategories } from "@/lib/categories";

// Las categorías son un filtro de /productos (?categoria=…). Esta ruta se
// mantiene para que los enlaces antiguos o compartidos sigan funcionando.
export default async function CategoriaPage({ params }: PageProps<"/productos/[categoria]">) {
  const { categoria } = await params;
  const cat = (await getCategories()).find((c) => c.slug === categoria);
  if (!cat) notFound();
  redirect(`/productos?categoria=${cat.slug}`);
}

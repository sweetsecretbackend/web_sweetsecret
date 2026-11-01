import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/site/CatalogPage";
import { categoryFromSlug } from "@/lib/catalog";

export async function generateMetadata({ params }: PageProps<"/productos/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const cat = categoryFromSlug(categoria);
  return { title: cat ? `${cat.name} · Sweet Secret` : "Sweet Secret" };
}

export default async function CategoriaPage({ params }: PageProps<"/productos/[categoria]">) {
  const { categoria } = await params;
  const cat = categoryFromSlug(categoria);
  if (!cat) notFound();
  return <CatalogPage category={cat.slug} />;
}

import type { ProductCategory } from "@/generated/prisma/client";

// Las tres categorías de producto individual son estructura del negocio
// (no contenido editable): definen las secciones de /productos.
export const PRODUCT_CATEGORIES = [
  { slug: "velas-y-aromas", name: "Velas y aromas", db: "VELAS_AROMAS" },
  { slug: "joyas", name: "Joyas", db: "JOYAS" },
  { slug: "delicias", name: "Delicias", db: "DELICIAS" },
] as const satisfies readonly { slug: string; name: string; db: ProductCategory }[];

export type ProductCategorySlug = (typeof PRODUCT_CATEGORIES)[number]["slug"];

export function categoryFromDb(db: ProductCategory) {
  return PRODUCT_CATEGORIES.find((c) => c.db === db)!;
}

export function categoryFromSlug(slug: string) {
  return PRODUCT_CATEGORIES.find((c) => c.slug === slug) ?? null;
}

// Posiciones de imagen del sitio gestionadas desde el admin (SiteImage.key).
// Cada una declara su relación de aspecto para que el editor recorte igual
// que se ve en la web.
export const SITE_IMAGE_SLOTS = {
  logo: { label: "Logo", aspect: "4 / 1" },
  "categoria.velas-y-aromas": { label: "Categoría: Velas y aromas", aspect: "4 / 3" },
  "categoria.joyas": { label: "Categoría: Joyas", aspect: "4 / 3" },
  "categoria.delicias": { label: "Categoría: Delicias", aspect: "4 / 3" },
} as const;

export type SiteImageKey = keyof typeof SITE_IMAGE_SLOTS;

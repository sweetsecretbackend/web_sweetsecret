import Link from "next/link";
import { db } from "@/lib/db";
import { PRODUCT_CATEGORIES, type ProductCategorySlug } from "@/lib/catalog";
import { serializeProduct } from "@/lib/serialize";
import { ProductTile } from "./ProductTile";

// Catálogo de productos sueltos: todas las categorías o una sola.
export async function CatalogPage({ category }: { category: ProductCategorySlug | null }) {
  const current = PRODUCT_CATEGORIES.find((c) => c.slug === category) ?? null;

  const rows = await db.product.findMany({
    where: { isActive: true, ...(current ? { category: current.db } : {}) },
    include: { variants: true },
    // Primero lo disponible; dentro, el orden que marque la admin.
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  const products = rows
    .map(serializeProduct)
    .sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0));

  const tabs = [{ slug: null, name: "Todo", href: "/productos" }, ...PRODUCT_CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, href: `/productos/${c.slug}` }))];

  return (
    <>
      <header className="muro md:grid-cols-12">
        <div className="pieza pieza-miel flex min-h-40 flex-col justify-end p-6 md:col-span-6 md:min-h-56 md:p-9">
          <h1 className="text-[44px] leading-[1.02] md:text-[clamp(48px,4.6vw,68px)]">
            {current ? current.name : "Productos"}
          </h1>
        </div>
        <nav aria-label="Categorías" className="muro grid-cols-2 md:col-span-6 md:grid-cols-2">
          {tabs.map((tab) => {
            const active = tab.slug === (current?.slug ?? null);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`pieza pieza-enlace flex min-h-14 items-end p-4 font-display text-xl leading-tight md:p-5 md:text-2xl ${
                  active ? "pieza-cobre" : "pieza-estano"
                }`}
              >
                {tab.name}
              </Link>
            );
          })}
        </nav>
      </header>

      {products.length === 0 ? (
        <p className="pieza pieza-bizcocho grid min-h-48 place-items-center p-8 text-center text-[15px] font-semibold">
          {current ? `Todavía no hay productos en ${current.name}.` : "Todavía no hay productos."}
        </p>
      ) : (
        <section aria-label="Productos" className="muro grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductTile key={p.id} product={p} priority={i < 4} />
          ))}
        </section>
      )}
    </>
  );
}

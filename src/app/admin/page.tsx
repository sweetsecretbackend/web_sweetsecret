import { db } from "@/lib/db";
import { formatEuros } from "@/lib/format";
import { categoryFromDb } from "@/lib/catalog";

// Esqueleto sin diseño (Fase 0). El CRUD completo llega en la Fase 9.
export default async function AdminCatalogPage() {
  const [products, boxes] = await Promise.all([
    db.product.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] }),
    db.boxType.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { components: true } } } }),
  ]);

  return (
    <div>
      <h1>Catálogo</h1>
      <h2>Productos</h2>
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            [{categoryFromDb(p.category).name}] {p.name} — {formatEuros(Number(p.price))} · stock {p.stock}
            {p.isOffer ? " · oferta" : ""} {p.isActive ? "" : "(inactivo)"}
          </li>
        ))}
      </ul>
      <h2>Cajas</h2>
      <ul>
        {boxes.map((b) => (
          <li key={b.id}>
            {b.name} — {b.price === null ? "sin precio" : formatEuros(Number(b.price))} · stock {b.stock}
            {b.allowBackorder ? " · admite encargo" : ""} · {b._count.components} componentes{" "}
            {b.isActive ? "" : "(inactiva)"}
          </li>
        ))}
      </ul>
    </div>
  );
}

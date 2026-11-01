import { db } from "@/lib/db";
import { serializeBoxType } from "@/lib/serialize";

// Esqueleto sin diseño (Fase 0). El CRUD completo llega en la Fase 9.
export default async function AdminCatalogPage() {
  const boxTypes = (await db.boxType.findMany({ orderBy: { order: "asc" } })).map(
    serializeBoxType,
  );

  return (
    <div>
      <h1>Catálogo</h1>
      <ul>
        {boxTypes.map((box) => (
          <li key={box.id}>
            {box.name} — {box.basePrice.toFixed(2)} € {box.isActive ? "" : "(inactiva)"}
          </li>
        ))}
      </ul>
    </div>
  );
}

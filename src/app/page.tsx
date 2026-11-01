import Link from "next/link";
import { db } from "@/lib/db";
import { serializeBoxType } from "@/lib/serialize";

// Esqueleto sin diseño (Fase 0). La portada real se define en la Fase 1.
export default async function HomePage() {
  const boxTypes = (
    await db.boxType.findMany({ where: { isActive: true }, orderBy: { order: "asc" } })
  ).map(serializeBoxType);

  return (
    <div>
      <h1>Sweet Secret Atelier</h1>
      <h2>Cajas</h2>
      <ul>
        {boxTypes.map((box) => (
          <li key={box.id}>
            <Link href={`/cajas/${box.slug}`}>{box.name}</Link> — {box.basePrice.toFixed(2)} €
          </li>
        ))}
      </ul>
    </div>
  );
}

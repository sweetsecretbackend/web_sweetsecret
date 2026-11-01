import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { serializeBoxTypeDetail } from "@/lib/serialize";
import { formatEuros } from "@/lib/format";

// Esqueleto sin diseño (Fase 0). La ficha y el configurador reales llegan en la Fase 5.
export default async function BoxDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const row = await db.boxType.findUnique({
    where: { slug },
    include: { components: { include: { options: true } } },
  });
  if (!row || !row.isActive) notFound();

  const box = serializeBoxTypeDetail(row);

  return (
    <div className="pieza pieza-estano p-6">
      <h1>{box.name}</h1>
      <p>{box.description}</p>
      <p>{box.price === null ? "Precio próximamente" : formatEuros(box.price)}</p>
      <h2>Contenido</h2>
      <ul>
        {box.components.map((c) => (
          <li key={c.id}>
            {c.name}
            {c.options.length > 0 && `: ${c.options.map((o) => o.name).join(" / ")}`}
          </li>
        ))}
      </ul>
    </div>
  );
}

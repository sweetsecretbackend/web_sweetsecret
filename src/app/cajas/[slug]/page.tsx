import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { serializeBoxType, serializeIngredient } from "@/lib/serialize";
import type { BoxTypeDetail } from "@/lib/types";

// Esqueleto sin diseño (Fase 0). El configurador real llega en la Fase 5,
// junto con el nuevo modelo de componentes de caja (Fase 3).
export default async function BoxDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const box = await db.boxType.findUnique({
    where: { slug },
    include: {
      slots: {
        orderBy: { order: "asc" },
        include: {
          options: {
            include: { ingredient: true },
            orderBy: { ingredient: { name: "asc" } },
          },
        },
      },
      includes: { include: { ingredient: true } },
    },
  });

  if (!box || !box.isActive) notFound();

  const detail: BoxTypeDetail = {
    ...serializeBoxType(box),
    slots: box.slots.map((slot) => ({
      id: slot.id,
      name: slot.name,
      description: slot.description,
      selectionType: slot.selectionType,
      order: slot.order,
      options: slot.options
        .map((o) => serializeIngredient(o.ingredient))
        .filter((i) => i.isActive),
    })),
    includes: box.includes.map((i) => serializeIngredient(i.ingredient)),
  };

  return (
    <div>
      <h1>{detail.name}</h1>
      <p>{detail.description}</p>
      <p>{detail.basePrice.toFixed(2)} €</p>
      <h2>Incluye</h2>
      <ul>
        {detail.includes.map((i) => (
          <li key={i.id}>{i.name}</li>
        ))}
      </ul>
      <h2>Opciones</h2>
      <ul>
        {detail.slots.map((slot) => (
          <li key={slot.id}>
            {slot.name}: {slot.options.map((o) => o.name).join(", ")}
          </li>
        ))}
      </ul>
    </div>
  );
}

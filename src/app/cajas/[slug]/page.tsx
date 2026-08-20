import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { serializeBoxType, serializeIngredient } from "@/lib/serialize";
import { BoxConfigurator } from "./BoxConfigurator";
import type { BoxTypeDetail } from "@/lib/types";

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
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:py-14">
      <BoxConfigurator box={detail} />
    </div>
  );
}

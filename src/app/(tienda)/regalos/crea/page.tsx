import type { Metadata } from "next";
import { db } from "@/lib/db";
import { CreaIntro } from "@/components/crea/CreaIntro";

export const metadata: Metadata = { title: "Crea tu regalo · Sweet Secret" };

// «Crea tu regalo»: la presentación (con el pie de la web). El botón lleva al
// constructor, /regalos/crea/preparar, que es solo los pasos.
export default async function CreaPage() {
  // Una foto de cada categoría alrededor de la caja.
  const categories = await db.category.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: {
      products: { where: { isActive: true, imageUrl: { not: null } }, orderBy: [{ order: "asc" }, { createdAt: "asc" }], take: 1, select: { id: true, name: true, imageUrl: true } },
    },
  });
  const pieces = categories.flatMap((c) => c.products).map((p) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl! }));

  return (
    <div className="flex-1 bg-crema">
      <CreaIntro pieces={pieces} />
    </div>
  );
}

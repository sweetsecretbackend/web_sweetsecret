import type { Metadata } from "next";
import { db } from "@/lib/db";
import { serializeBoxTypeDetail } from "@/lib/serialize";
import { Escaparate } from "@/components/regalos/Escaparate";

export const metadata: Metadata = { title: "Regalos · Sweet Secret" };

// Cajas prediseñadas: las activas, en el orden que marque la admin, con su
// contenido. Sin cajas, solo la entrada y «Crea tu regalo».
export default async function RegalosPage() {
  const rows = await db.boxType.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { components: { include: { options: true } } },
  });

  return <Escaparate boxes={rows.map(serializeBoxTypeDetail)} />;
}

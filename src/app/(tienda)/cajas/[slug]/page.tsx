import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { BOX_TINTS } from "@/lib/catalog";
import { serializeBoxTypeDetail } from "@/lib/serialize";
import { BoxShowcase } from "@/components/cajas/BoxShowcase";

async function getBox(slug: string) {
  const row = await db.boxType.findUnique({
    where: { slug },
    include: { components: { include: { options: true } } },
  });
  return row && row.isActive ? serializeBoxTypeDetail(row) : null;
}

export async function generateMetadata({ params }: PageProps<"/cajas/[slug]">): Promise<Metadata> {
  const box = await getBox((await params).slug);
  return { title: box ? `${box.name} · Sweet Secret` : "Sweet Secret" };
}

// Ficha de una caja prediseñada: la misma estructura que la de producto, con
// su contenido y las opciones a elegir (cada una con su foto). El color de la
// caja (el de /regalos) tiñe el sombreado y el fondo de la foto.
export default async function BoxPage({ params }: PageProps<"/cajas/[slug]">) {
  const box = await getBox((await params).slug);
  if (!box) notFound();
  return (
    <div className="flex-1 bg-crema" style={{ "--tinte": BOX_TINTS[box.tint].color } as React.CSSProperties}>
      <BoxShowcase box={box} />
    </div>
  );
}

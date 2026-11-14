import type { Metadata } from "next";
import { db } from "@/lib/db";
import { boxTint } from "@/lib/catalog";
import { BoxTable } from "@/components/admin/BoxTable";

export const metadata: Metadata = { title: "Cajas" };

export default async function AdminBoxesPage() {
  const rows = await db.boxType.findMany({
    // El orden de /regalos.
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { components: { select: { _count: { select: { options: true } } } } },
  });

  return (
    <BoxTable
      boxes={rows.map((b) => ({
        id: b.id,
        name: b.name,
        occasion: b.occasion,
        price: b.price === null ? null : Number(b.price),
        stock: b.stock,
        allowBackorder: b.allowBackorder,
        isOffer: b.isOffer,
        isActive: b.isActive,
        imageUrl: b.imageUrl,
        tint: boxTint(b.tint),
        components: b.components.length,
        choices: b.components.filter((c) => c._count.options > 0).length,
      }))}
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { boxTint } from "@/lib/catalog";
import { BoxForm } from "@/components/admin/BoxForm";

export const metadata: Metadata = { title: "Caja" };

export default async function EditBoxPage({ params }: PageProps<"/admin/cajas/[id]">) {
  const { id } = await params;
  const b = await db.boxType.findUnique({
    where: { id },
    include: { components: { orderBy: { order: "asc" }, include: { options: { orderBy: { order: "asc" } } } } },
  });
  if (!b) notFound();

  return (
    <BoxForm
      key={b.id}
      slug={b.slug}
      initial={{
        id: b.id,
        name: b.name,
        occasion: b.occasion ?? "",
        tagline: b.tagline ?? "",
        description: b.description ?? "",
        price: b.price === null ? "" : Number(b.price).toFixed(2).replace(".", ","),
        stock: b.stock,
        allowBackorder: b.allowBackorder,
        isOffer: b.isOffer,
        tint: boxTint(b.tint),
        personalizationEnabled: b.personalizationEnabled,
        isActive: b.isActive,
        imageUrl: b.imageUrl,
        components: b.components.map((c) => ({
          key: c.id,
          id: c.id,
          name: c.name,
          choice: c.options.length > 0,
          options: c.options.map((o) => ({ key: o.id, id: o.id, name: o.name, imageUrl: o.imageUrl })),
        })),
      }}
    />
  );
}

import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getGiftExtras } from "@/lib/gift-server";
import { GiftSettings } from "@/components/admin/GiftSettings";

export const metadata: Metadata = { title: "Crea tu regalo" };

export default async function AdminGiftPage() {
  const [rows, extras] = await Promise.all([
    db.giftPresentation.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
    getGiftExtras(),
  ]);
  return (
    <GiftSettings
      packagings={rows.map((p) => ({ id: p.id, name: p.name, description: p.description, price: Number(p.price), imageUrl: p.imageUrl, isActive: p.isActive }))}
      extras={extras}
    />
  );
}

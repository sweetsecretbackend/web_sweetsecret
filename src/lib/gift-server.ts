import "server-only";
import { db } from "@/lib/db";
import { GIFT_EXTRAS, GIFT_EXTRA_KEYS, type GiftExtra, type GiftPackaging } from "@/lib/gift";

/** Packagings activos, en su orden (para el constructor y la cesta). */
export async function getPackagings(): Promise<GiftPackaging[]> {
  const rows = await db.giftPresentation.findMany({ where: { isActive: true }, orderBy: [{ order: "asc" }, { price: "asc" }] });
  return rows.map((p) => ({ id: p.id, name: p.name, description: p.description, price: Number(p.price), imageUrl: p.imageUrl }));
}

/** Los tres extras con lo que haya puesto la admin (o los valores por defecto). */
export async function getGiftExtras(): Promise<GiftExtra[]> {
  const rows = await db.giftExtra.findMany();
  return GIFT_EXTRA_KEYS.map((key) => {
    const row = rows.find((r) => r.key === key);
    const base = GIFT_EXTRAS[key];
    return {
      key,
      name: row?.name || base.name,
      description: row ? row.description : base.description,
      price: row ? Number(row.price) : 0,
      enabled: row ? row.enabled : base.enabled,
    };
  });
}

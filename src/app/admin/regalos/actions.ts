"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { isValidPhotoUrl } from "@/lib/photos";
import { GIFT_EXTRA_KEYS, type GiftExtraKey } from "@/lib/gift";

// «Crea tu regalo» en el admin: el packaging (lo que se suma al precio de los
// productos) y los extras opcionales (dedicatoria, foto, QR) con su precio.

type Result = { ok: true } | { ok: false; error: string };
const DENIED: Result = { ok: false, error: "Solo la administración puede hacer esto." };

async function isAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  return !!session?.user.isAdmin;
}

const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** «5», «5,50», «0» → número; vacío → 0; mal escrito → NaN. */
function price(raw: unknown): number {
  const s = String(raw ?? "").replace(/[\s€]/g, "").replace(",", ".");
  if (!s) return 0;
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(s)) return NaN;
  return Number(s);
}

function done() {
  revalidatePath("/admin/regalos");
  revalidatePath("/regalos/crea");
}

export interface PackagingInput {
  id?: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string | null;
  isActive: boolean;
}

export async function savePackaging(input: PackagingInput): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  const name = line(input.name, 60);
  if (!name) return { ok: false, error: "Ponle un nombre." };
  const p = price(input.price);
  if (Number.isNaN(p)) return { ok: false, error: "El precio se escribe así: 5 o 5,50." };
  const imageUrl = input.imageUrl ? String(input.imageUrl).trim() : null;
  if (imageUrl && !isValidPhotoUrl(imageUrl)) return { ok: false, error: "Esa foto no es válida." };
  const data = { name, description: line(input.description, 240) || null, price: p, imageUrl, isActive: !!input.isActive };
  try {
    if (input.id) {
      await db.giftPresentation.update({ where: { id: input.id }, data });
    } else {
      const last = await db.giftPresentation.findFirst({ orderBy: { order: "desc" }, select: { order: true } });
      await db.giftPresentation.create({ data: { ...data, order: (last?.order ?? -1) + 1 } });
    }
  } catch (err) {
    console.error("[admin] packaging:", err);
    return { ok: false, error: "No se ha podido guardar. Inténtalo de nuevo." };
  }
  done();
  return { ok: true };
}

export async function deletePackaging(id: string): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  const active = await db.giftPresentation.count({ where: { isActive: true, id: { not: id } } });
  if (active === 0) return { ok: false, error: "Tiene que quedar al menos un packaging activo: el regalo siempre va en caja." };
  await db.giftPresentation.delete({ where: { id } }).catch(() => null);
  done();
  return { ok: true };
}

export async function movePackaging(id: string, direction: -1 | 1): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  const all = await db.giftPresentation.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const i = all.findIndex((p) => p.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= all.length) return { ok: true };
  [all[i], all[j]] = [all[j], all[i]];
  await db.$transaction(all.map((p, order) => db.giftPresentation.update({ where: { id: p.id }, data: { order } })));
  done();
  return { ok: true };
}

export interface ExtraInput {
  key: GiftExtraKey;
  name: string;
  description: string;
  price: string;
  enabled: boolean;
}

export async function saveExtras(list: ExtraInput[]): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  const rows = [];
  for (const e of list) {
    if (!GIFT_EXTRA_KEYS.includes(e.key)) continue;
    const name = line(e.name, 60);
    if (!name) return { ok: false, error: "Cada extra necesita un nombre." };
    const p = price(e.price);
    if (Number.isNaN(p)) return { ok: false, error: `El precio de «${name}» se escribe así: 2 o 2,50.` };
    rows.push({ key: e.key, name, description: line(e.description, 240) || null, price: p, enabled: !!e.enabled });
  }
  await db.$transaction(rows.map((r) => db.giftExtra.upsert({ where: { key: r.key }, create: r, update: r })));
  done();
  return { ok: true };
}

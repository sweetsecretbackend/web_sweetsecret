"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { SITE_TEXTS, isSiteTextKey, normalizeText } from "@/lib/site-texts";

export type SaveTextResult = { ok: true; value: string } | { ok: false; error: string };

// Guarda un texto del sitio. Solo la admin. Vacío también se guarda (el texto
// desaparece de la web); igual al texto por defecto, se borra la fila.
export async function saveSiteText(key: string, raw: string): Promise<SaveTextResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.isAdmin) return { ok: false, error: "Solo la administración puede editar los textos." };
  if (!isSiteTextKey(key)) return { ok: false, error: "Ese texto no existe." };
  if (typeof raw !== "string") return { ok: false, error: "Texto no válido." };

  const value = normalizeText(raw);

  if (value === SITE_TEXTS[key].default) {
    await db.siteText.deleteMany({ where: { key } });
  } else {
    await db.siteText.upsert({ where: { key }, create: { key, value }, update: { value } });
  }

  revalidatePath("/", "layout");
  return { ok: true, value };
}

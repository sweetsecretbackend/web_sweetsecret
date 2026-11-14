"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { deletePhotoIfUnused, isValidPhotoUrl } from "@/lib/photos";
import { SITE_IMAGE_SLOTS, ZOOM_MAX, ZOOM_MIN, type SiteImageKey } from "@/lib/catalog";
import type { SiteImageData } from "@/lib/site-images";

export type SaveImageResult = { ok: true } | { ok: false; error: string };

const isSlot = (key: string): key is SiteImageKey => Object.hasOwn(SITE_IMAGE_SLOTS, key);
const clamp = (n: unknown, min: number, max: number, fallback: number) =>
  typeof n === "number" && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;

async function isAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  return !!session?.user.isAdmin;
}

// Guarda la foto de una posición del sitio con su encuadre. Solo admin. Si
// sustituye a otra subida a R2, borra la anterior.
export async function saveSiteImage(key: string, data: SiteImageData): Promise<SaveImageResult> {
  if (!(await isAdmin())) return { ok: false, error: "Solo la administración puede cambiar las fotos." };
  if (!isSlot(key)) return { ok: false, error: "Esa posición de foto no existe." };
  const url = typeof data?.url === "string" ? data.url.trim() : "";
  // Fotos subidas a R2 o, para pruebas locales, las de public/.
  if (!isValidPhotoUrl(url)) return { ok: false, error: "La foto no es válida." };

  const values = {
    url,
    alt: typeof data.alt === "string" ? data.alt.trim().slice(0, 200) : "",
    focalX: clamp(data.focalX, 0, 100, 50),
    focalY: clamp(data.focalY, 0, 100, 50),
    zoom: clamp(data.zoom, ZOOM_MIN, ZOOM_MAX, 1),
  };
  const previous = await db.siteImage.findUnique({ where: { key }, select: { url: true } });
  await db.siteImage.upsert({ where: { key }, create: { key, ...values }, update: values });
  if (previous && previous.url !== url) await deletePhotoIfUnused(previous.url);

  revalidatePath("/", "layout");
  return { ok: true };
}

// Una foto subida (desde el modo edición o el panel de administración) que al
// final no se guardó: se borra de R2 si nada la usa.
export async function discardUpload(url: string): Promise<void> {
  if (!(await isAdmin()) || typeof url !== "string") return;
  await deletePhotoIfUnused(url);
}

// Quita la foto de una posición (se ve el hueco o el nombre, en el logo).
export async function removeSiteImage(key: string): Promise<SaveImageResult> {
  if (!(await isAdmin())) return { ok: false, error: "Solo la administración puede cambiar las fotos." };
  if (!isSlot(key)) return { ok: false, error: "Esa posición de foto no existe." };
  const previous = await db.siteImage.findUnique({ where: { key }, select: { url: true } });
  await db.siteImage.deleteMany({ where: { key } });
  if (previous) await deletePhotoIfUnused(previous.url);
  revalidatePath("/", "layout");
  return { ok: true };
}

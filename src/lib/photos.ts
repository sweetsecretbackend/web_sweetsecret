import "server-only";
import { db } from "@/lib/db";
import { deleteImage, isR2Url } from "@/lib/r2";

// Fotos subidas desde la web (modo edición y panel de administración). Cada
// sitio sube a su carpeta de R2; una foto solo se borra cuando ya no la usa
// nada (fotos del sitio, productos, cajas, componentes o presentaciones).

export const PHOTO_FOLDERS = ["sitio", "productos", "cajas"] as const;
export type PhotoFolder = (typeof PHOTO_FOLDERS)[number];

export function isPhotoFolder(value: unknown): value is PhotoFolder {
  return typeof value === "string" && (PHOTO_FOLDERS as readonly string[]).includes(value);
}

/** ¿Es una foto subida por la web (en R2, en una de nuestras carpetas)? */
export function isUploadedPhoto(url: string) {
  return isR2Url(url) && PHOTO_FOLDERS.some((f) => url.includes(`/${f}/`));
}

/** Dirección de foto aceptable: subida a R2 o, para pruebas locales, de public/. */
export function isValidPhotoUrl(url: string) {
  return isR2Url(url) || /^\/[\w\-./()&]+$/.test(url);
}

/** Borra de R2 una foto subida que ya no usa nada. */
export async function deletePhotoIfUnused(url: string | null | undefined) {
  if (!url || !isUploadedPhoto(url)) return;
  const uses = await Promise.all([
    db.siteImage.count({ where: { url } }),
    db.product.count({ where: { imageUrl: url } }),
    db.boxType.count({ where: { imageUrl: url } }),
    db.boxComponent.count({ where: { imageUrl: url } }),
    db.boxComponentOption.count({ where: { imageUrl: url } }),
    db.giftPresentation.count({ where: { imageUrl: url } }),
  ]);
  if (uses.some((n) => n > 0)) return;
  await deleteImage(url);
}

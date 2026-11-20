import "server-only";
import { db } from "@/lib/db";
import { deleteImage, isR2Url } from "@/lib/r2";
import { SITE_IMAGE_SLOTS, type SiteImageKey } from "@/lib/catalog";

// Fotos subidas a R2: forman la galería (biblioteca de fotos). Cada sitio
// sube a su carpeta (modo edición → sitio/, admin → productos/ y cajas/, la
// galería → biblioteca/), pero todas se pueden usar en cualquier sitio.
// Cambiar o quitar una foto NO la borra: se queda en la galería para volver
// a usarla. Solo se borra a mano desde la galería, y únicamente si no la usa
// nada. (La excepción: una subida rota, que la web no consigue abrir.)

export const PHOTO_FOLDERS = ["sitio", "productos", "cajas", "biblioteca"] as const;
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

/** Dónde se usa cada foto: dirección → sitios («Portada · Foto grande»,
 *  «Producto · Vela de soja»…). Lo que no aparece, no lo usa nada. */
export async function photoUses(): Promise<Map<string, string[]>> {
  const [site, products, boxes, components, options, presentations] = await Promise.all([
    db.siteImage.findMany({ select: { key: true, url: true } }),
    db.product.findMany({ where: { imageUrl: { not: null } }, select: { name: true, imageUrl: true } }),
    db.boxType.findMany({ where: { imageUrl: { not: null } }, select: { name: true, imageUrl: true } }),
    db.boxComponent.findMany({ where: { imageUrl: { not: null } }, select: { name: true, imageUrl: true, boxType: { select: { name: true } } } }),
    db.boxComponentOption.findMany({
      where: { imageUrl: { not: null } },
      select: { name: true, imageUrl: true, component: { select: { boxType: { select: { name: true } } } } },
    }),
    db.giftPresentation.findMany({ where: { imageUrl: { not: null } }, select: { name: true, imageUrl: true } }),
  ]);
  const uses = new Map<string, string[]>();
  const add = (url: string | null, label: string) => {
    if (!url) return;
    uses.set(url, [...(uses.get(url) ?? []), label]);
  };
  for (const s of site) add(s.url, SITE_IMAGE_SLOTS[s.key as SiteImageKey]?.label ?? s.key);
  for (const p of products) add(p.imageUrl, `Producto · ${p.name}`);
  for (const b of boxes) add(b.imageUrl, `Caja · ${b.name}`);
  for (const c of components) add(c.imageUrl, `${c.boxType.name} · ${c.name}`);
  for (const o of options) add(o.imageUrl, `${o.component.boxType.name} · opción ${o.name}`);
  for (const g of presentations) add(g.imageUrl, `Presentación · ${g.name}`);
  return uses;
}

/** Borra de R2 una foto subida que no usa nada (solo para subidas rotas o
 *  el borrado a mano desde la galería). Devuelve dónde se usa, si se usa. */
export async function deletePhotoIfUnused(url: string | null | undefined): Promise<string[]> {
  if (!url || !isUploadedPhoto(url)) return [];
  const used = (await photoUses()).get(url) ?? [];
  if (!used.length) await deleteImage(url);
  return used;
}

"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { listImages } from "@/lib/r2";
import { deletePhotoIfUnused, isUploadedPhoto, PHOTO_FOLDERS, photoUses } from "@/lib/photos";

// Galería de fotos (solo admin): todo lo subido a R2 por la web, con dónde se
// usa cada foto. Se abre desde el modo edición y desde el panel.

export interface LibraryPhoto {
  url: string;
  /** Nombre legible (sale de la clave: «cera-jasmine-2»). */
  name: string;
  size: number;
  uploadedAt: string;
  /** Dónde se usa; vacío = libre (se puede borrar). */
  uses: string[];
}

async function isAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  return !!session?.user.isAdmin;
}

/** «biblioteca/cera-jasmine-2-1a2b3c4d.webp» → «cera jasmine 2». Las subidas
 *  antiguas (solo un uuid) se quedan en «Foto». */
function displayName(key: string) {
  const base = key.split("/").pop()!.replace(/\.[^.]+$/, "");
  const withoutId = base.replace(/-?[0-9a-f]{8}(-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?$/i, "");
  return withoutId.replace(/-/g, " ").trim() || "Foto";
}

export async function listLibrary(): Promise<{ ok: true; photos: LibraryPhoto[] } | { ok: false; error: string }> {
  if (!(await isAdmin())) return { ok: false, error: "Solo la administración puede ver la galería." };
  try {
    const [stored, uses] = await Promise.all([listImages(PHOTO_FOLDERS), photoUses()]);
    const photos = stored
      .map((s) => ({ url: s.url, name: displayName(s.key), size: s.size, uploadedAt: s.uploadedAt, uses: uses.get(s.url) ?? [] }))
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
    return { ok: true, photos };
  } catch (err) {
    console.error("[galería]", err);
    return { ok: false, error: "No se pudo cargar la galería. Inténtalo de nuevo." };
  }
}

/** Borra una foto de la galería, solo si no la usa nada. */
export async function deleteLibraryPhoto(url: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await isAdmin())) return { ok: false, error: "Solo la administración puede borrar fotos." };
  if (typeof url !== "string" || !isUploadedPhoto(url)) return { ok: false, error: "Esa foto no es de la galería." };
  const used = await deletePhotoIfUnused(url);
  if (used.length) return { ok: false, error: `No se puede borrar: se usa en ${used.join(", ")}.` };
  return { ok: true };
}

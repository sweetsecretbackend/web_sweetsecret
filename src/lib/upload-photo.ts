import { getImageProps } from "next/image";

// Subida de fotos desde el navegador (modo edición y panel de administración):
// se reduce aquí, se manda a POST /api/admin/upload y se comprueba que la web
// la puede servir antes de darla por buena.

/** La foto servida por nuestro servidor (el optimizador de Next), como la ve
 *  la web publicada: el navegador no la pide a R2 directamente. */
export function viaServer(url: string, width = 1080) {
  return getImageProps({ src: url, alt: "", width, height: width }).props.src;
}

/** Miniatura (galería, listas del admin). */
export const thumb = (url: string) => viaServer(url, 384);

export type UploadFolder = "sitio" | "productos" | "cajas" | "biblioteca";

/** ¿Carga esta imagen, a través de nuestro servidor? (con un tope de 20 s) */
export function loads(url: string): Promise<boolean> {
  return new Promise((done) => {
    const img = new Image();
    const timer = window.setTimeout(() => done(false), 20000);
    img.onload = () => {
      window.clearTimeout(timer);
      done(true);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      done(false);
    };
    img.src = viaServer(url);
  });
}

/** Reduce la foto antes de subirla (el móvil saca fotos de 5-10 MB). */
export async function shrink(file: File, maxSide: number): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // Hay JPG que el navegador no sabe reducir (CMYK, por ejemplo): si son
    // de un formato admitido y no pesan demasiado, se suben tal cual.
    if (["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 10 * 1024 * 1024) return file;
    throw new Error(
      /\.hei[cf]$/i.test(file.name) || /hei[cf]/i.test(file.type)
        ? "Este navegador no sabe abrir fotos HEIC (las del iPhone). Pásala antes a JPG, o súbela desde el propio iPhone (Safari la convierte sola)."
        : "No se ha podido leer esa foto. Prueba a guardarla otra vez como JPG o PNG.",
    );
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, 0.86));
  // WebP conserva la transparencia (logos) y pesa poco; si el navegador no
  // sabe codificarlo, JPEG.
  const webp = await encode("image/webp");
  if (webp?.type === "image/webp") return webp;
  const jpeg = await encode("image/jpeg");
  if (!jpeg) throw new Error("No se pudo preparar la foto.");
  return jpeg;
}

/** Foto subida a R2 que la web no consigue servir (se puede enlazar para probarla). */
export class UnreachablePhotoError extends Error {
  constructor(public url: string) {
    super(
      "La foto se ha subido a R2, pero el servidor de la web no consigue abrirla en su dirección pública. Puede ser un corte de la red (como los bloqueos de LaLiga a Cloudflare, que se levantan solos) o la configuración del bucket: en Cloudflare, R2 → el bucket → Settings → Public access → R2.dev subdomain → Allow Access, y que esa dirección sea la de R2_PUBLIC_URL.",
    );
  }
}

/** Reduce, sube y comprueba una foto. Devuelve su dirección. */
export async function uploadPhoto(file: File, { folder, maxSide = 2400 }: { folder: UploadFolder; maxSide?: number }) {
  if (!file.type.startsWith("image/")) throw new Error("Eso no es una foto.");
  const blob = await shrink(file, maxSide);
  const form = new FormData();
  // Con su nombre: la clave en R2 lo lleva y la galería lo enseña.
  form.append("file", new File([blob], file.name || "foto", { type: blob.type }));
  form.append("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? "No se pudo subir la foto.");
  // Antes de aceptarla, comprobar que se ve: mejor decirlo aquí que guardar
  // una foto que no sale.
  if (!(await loads(data.url))) throw new UnreachablePhotoError(data.url);
  return data.url;
}

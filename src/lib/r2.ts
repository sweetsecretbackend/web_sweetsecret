import "server-only";
import { DeleteObjectCommand, GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const bucket = () => process.env.R2_BUCKET_NAME!;
const publicBase = () => process.env.R2_PUBLIC_URL!.replace(/\/$/, "");

/** Nombre legible para la clave en R2 a partir del nombre del archivo
 *  («Vela Lavanda (2).jpg» → «vela-lavanda-2»); así la galería lo enseña. */
export function photoSlug(fileName: string): string {
  const slug = fileName
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "foto";
}

/** Clave nueva en R2: `carpeta/nombre-xxxxxxxx.ext` (el sufijo evita choques). */
export function photoKey(folder: string, fileName: string, ext: string): string {
  return `${folder}/${photoSlug(fileName)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
}

const EXT: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/avif": "avif" };

/** Sube una imagen a R2 bajo `carpeta/` y devuelve su URL pública. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const key = photoKey(folder, file.name, EXT[file.type] ?? "bin");
  await r2.send(
    new PutObjectCommand({
      Bucket: bucket(),
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${publicBase()}/${key}`;
}

export interface StoredImage {
  key: string;
  url: string;
  size: number;
  uploadedAt: string;
}

/** Todas las imágenes bajo esas carpetas de R2. */
export async function listImages(prefixes: readonly string[]): Promise<StoredImage[]> {
  const found: StoredImage[] = [];
  for (const prefix of prefixes) {
    let token: string | undefined;
    do {
      const page = await r2.send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: `${prefix}/`, ContinuationToken: token }));
      for (const o of page.Contents ?? []) {
        if (!o.Key || o.Key.endsWith("/")) continue;
        found.push({
          key: o.Key,
          url: `${publicBase()}/${o.Key}`,
          size: o.Size ?? 0,
          uploadedAt: (o.LastModified ?? new Date(0)).toISOString(),
        });
      }
      token = page.NextContinuationToken;
    } while (token);
  }
  return found;
}

export function isR2Url(url: string): boolean {
  return !!process.env.R2_PUBLIC_URL && url.startsWith(`${publicBase()}/`);
}

/** Borra de R2 una imagen subida por la web (las demás URLs se ignoran). */
export async function deleteImage(url: string): Promise<void> {
  if (!isR2Url(url)) return;
  const key = url.slice(publicBase().length + 1);
  await r2.send(new DeleteObjectCommand({ Bucket: bucket(), Key: key })).catch((err) => {
    console.error("[r2] no se pudo borrar", key, err);
  });
}

/** URL pública de una clave de R2. */
export const publicUrl = (key: string) => `${publicBase()}/${key}`;

/** Lee del bucket público por la API (no por la URL pública): lo usa el
 *  servidor para servir desde nuestro dominio lo que no pasa por el
 *  optimizador de imágenes (las fotos de los emails, `/email-foto/…`). */
export async function readPublic(key: string): Promise<{ body: Uint8Array; contentType: string }> {
  const r = await r2.send(new GetObjectCommand({ Bucket: bucket(), Key: key }));
  return { body: await r.Body!.transformToByteArray(), contentType: r.ContentType ?? "application/octet-stream" };
}

/** Sube bytes ya preparados a una clave fija (p. ej. las versiones de las
 *  fotos para los emails, en `email/`, fuera de la galería). */
export async function uploadBuffer(key: string, body: Buffer, contentType: string): Promise<string> {
  await r2.send(
    new PutObjectCommand({ Bucket: bucket(), Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }),
  );
  return publicUrl(key);
}

// ── Almacén privado: fotos de clientes para sus regalos ──
// Nunca tiene acceso público: se sube desde el servidor y la admin la
// descarga a través de la web (/api/admin/regalo-foto/[id]), con sesión.

const privateBucket = () => {
  const name = process.env.R2_PRIVATE_BUCKET_NAME;
  if (!name) throw new Error("Falta R2_PRIVATE_BUCKET_NAME (almacén privado de las fotos de regalo).");
  return name;
};

export const privateStorageReady = () => Boolean(process.env.R2_PRIVATE_BUCKET_NAME);

export async function uploadPrivate(key: string, body: Buffer, contentType: string): Promise<void> {
  await r2.send(new PutObjectCommand({ Bucket: privateBucket(), Key: key, Body: body, ContentType: contentType }));
}

export async function readPrivate(key: string) {
  const r = await r2.send(new GetObjectCommand({ Bucket: privateBucket(), Key: key }));
  return { body: r.Body, contentType: r.ContentType ?? "application/octet-stream", size: r.ContentLength };
}

export async function deletePrivate(key: string): Promise<void> {
  await r2.send(new DeleteObjectCommand({ Bucket: privateBucket(), Key: key }));
}

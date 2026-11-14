import "server-only";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const publicBase = () => process.env.R2_PUBLIC_URL!.replace(/\/$/, "");

/** Sube una imagen a R2 bajo `carpeta/` y devuelve su URL pública. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const ext = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/avif": "avif" }[file.type] ?? "bin";
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${publicBase()}/${key}`;
}

export function isR2Url(url: string): boolean {
  return !!process.env.R2_PUBLIC_URL && url.startsWith(`${publicBase()}/`);
}

/** Borra de R2 una imagen subida por la web (las demás URLs se ignoran). */
export async function deleteImage(url: string): Promise<void> {
  if (!isR2Url(url)) return;
  const key = url.slice(publicBase().length + 1);
  await r2.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME!, Key: key })).catch((err) => {
    console.error("[r2] no se pudo borrar", key, err);
  });
}

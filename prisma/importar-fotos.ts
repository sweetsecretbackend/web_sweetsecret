// Sube a la galería (R2, carpeta biblioteca/) todas las fotos de una carpeta
// del ordenador, reducidas a WebP (lado mayor 2400 px, como las subidas de la
// web). El nombre del archivo pasa a la galería: conviene ponerles nombres
// que digan qué son («cera-jasmine-1.jpg»).
//
//   npm run fotos:importar -- "C:/ruta/a/la/carpeta"
//
// HEIC (iPhone): sharp no los lee; hay que pasarlos antes a JPG.
import { config } from "dotenv";
config({ path: ".env.local" });
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
});
const bucket = process.env.R2_BUCKET_NAME!;

// Igual que photoSlug/photoKey en src/lib/r2.ts.
const slug = (name: string) =>
  name
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "foto";

async function main() {
  const dir = process.argv[2];
  if (!dir || !fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) {
    console.error('Uso: npm run fotos:importar -- "C:/ruta/a/la/carpeta"');
    process.exitCode = 1;
    return;
  }
  const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f)).sort();
  const skipped = fs.readdirSync(dir).filter((f) => /\.hei[cf]$/i.test(f));
  if (skipped.length) console.warn(`Se saltan ${skipped.length} HEIC (pásalos antes a JPG): ${skipped.join(", ")}`);
  for (const f of files) {
    const file = path.join(dir, f);
    const meta = await sharp(file).metadata();
    // Ya en WebP y a su tamaño: tal cual (sin comprimir dos veces).
    const ready = meta.format === "webp" && Math.max(meta.width ?? 0, meta.height ?? 0) <= 2400;
    const body = ready
      ? fs.readFileSync(file)
      : await sharp(file).rotate().resize({ width: 3840, height: 3840, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer();
    const key = `biblioteca/${slug(f)}-${crypto.randomUUID().slice(0, 8)}.webp`;
    await r2.send(
      new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: "image/webp", CacheControl: "public, max-age=31536000, immutable" }),
    );
    console.log(`✓ ${f} → ${key} (${Math.round(body.length / 1024)} KB)`);
  }
  console.log(`${files.length} fotos subidas a la galería.`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

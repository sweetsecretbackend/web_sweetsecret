// Fotos de R2 que no usa nada: subidas desde la web (modo edición → sitio/,
// panel → productos/ y cajas/, galería → biblioteca/). Ahora es normal que
// haya (la galería guarda todo lo subido para volver a usarlo), así que esto
// es solo para hacer limpieza a lo grande; lo normal es borrar desde la
// galería (/admin/fotos), foto a foto.
//
//   npm run fotos:limpiar             las lista
//   npm run fotos:limpiar -- --borrar las borra
import { config } from "dotenv";
config({ path: ".env.local" });
import { DeleteObjectCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
});
const bucket = process.env.R2_BUCKET_NAME!;
const base = process.env.R2_PUBLIC_URL!.replace(/\/$/, "");

async function main() {
  const urls = await Promise.all([
    db.siteImage.findMany({ select: { url: true } }).then((r) => r.map((x) => x.url)),
    db.product.findMany({ select: { imageUrl: true } }).then((r) => r.map((x) => x.imageUrl)),
    db.boxType.findMany({ select: { imageUrl: true } }).then((r) => r.map((x) => x.imageUrl)),
    db.boxComponent.findMany({ select: { imageUrl: true } }).then((r) => r.map((x) => x.imageUrl)),
    db.boxComponentOption.findMany({ select: { imageUrl: true } }).then((r) => r.map((x) => x.imageUrl)),
    db.giftPresentation.findMany({ select: { imageUrl: true } }).then((r) => r.map((x) => x.imageUrl)),
  ]);
  const used = new Set(urls.flat().filter(Boolean));
  const keys: string[] = [];
  for (const prefix of ["sitio/", "productos/", "cajas/", "biblioteca/"]) {
    let token: string | undefined;
    do {
      const page = await r2.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }));
      for (const o of page.Contents ?? []) if (o.Key) keys.push(o.Key);
      token = page.NextContinuationToken;
    } while (token);
  }

  const orphans = keys.filter((k) => !used.has(`${base}/${k}`));
  console.log(`${keys.length} fotos subidas (sitio/, productos/, cajas/, biblioteca/), ${orphans.length} sin usar.`);
  for (const k of orphans) console.log("·", k);
  if (!process.argv.includes("--borrar") || !orphans.length) return;
  for (const k of orphans) await r2.send(new DeleteObjectCommand({ Bucket: bucket, Key: k }));
  console.log("Borradas.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

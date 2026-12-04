// Borra las fotos de regalo que se subieron pero no acabaron en ningún
// pedido (se quedó en la cesta o no pagó) pasados 7 días: del almacén privado
// de R2 y de la base de datos. Las de pedidos no se tocan nunca.
//
//   npm run fotos:regalo:limpiar               lista las que se borrarían
//   npm run fotos:regalo:limpiar -- --borrar   las borra
//   npm run prod -- npm run fotos:regalo:limpiar -- --borrar   en producción
import { config } from "dotenv";
config({ path: ".env.local", quiet: true });

const { db } = await import("../src/lib/db");
const { deletePrivate } = await import("../src/lib/r2");

const DAYS = 7;
const remove = process.argv.includes("--borrar");
const old = await db.giftPhoto.findMany({
  where: { orderId: null, createdAt: { lt: new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000) } },
  orderBy: { createdAt: "asc" },
});

if (!old.length) console.log(`Ninguna foto sin pedido de hace más de ${DAYS} días.`);
for (const p of old) {
  const line = `${p.createdAt.toLocaleDateString("es-ES")}  ${(p.size / 1024 / 1024).toFixed(1)} MB  ${p.key}`;
  if (!remove) {
    console.log(`· ${line}`);
    continue;
  }
  try {
    await deletePrivate(p.key);
    await db.giftPhoto.delete({ where: { id: p.id } });
    console.log(`✓ borrada ${line}`);
  } catch (err) {
    console.error(`✗ no se pudo borrar ${p.key}:`, err);
  }
}
if (old.length && !remove) console.log(`\n${old.length} foto(s). Para borrarlas: npm run fotos:regalo:limpiar -- --borrar`);
await db.$disconnect();

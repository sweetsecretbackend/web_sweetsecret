import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { privateStorageReady, uploadPrivate } from "@/lib/r2";
import { getGiftExtras } from "@/lib/gift-server";
import { PHOTO_RULES, photoQuality } from "@/lib/gift";

// Subida de la foto que un cliente quiere imprimir en su regalo. Va al
// almacén PRIVADO de R2 tal cual (sin comprimir: es para imprimir) y queda
// apuntada en GiftPhoto sin pedido; al pagar se enlaza al pedido y la admin
// la descarga desde él. Exige sesión (nadie anónimo sube archivos) y un tope
// diario por persona.

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif" };
const DAILY_LIMIT = 15;

const fail = (message: string, status = 400) => Response.json({ ok: false, error: message }, { status });

async function dimensions(buf: Buffer): Promise<{ width: number; height: number } | null> {
  try {
    const sharp = (await import("sharp")).default;
    const m = await sharp(buf).metadata();
    if (!m.width || !m.height) return null;
    // EXIF 5-8: la foto está girada 90°, el ancho real es el alto.
    return m.orientation && m.orientation >= 5 ? { width: m.height, height: m.width } : { width: m.width, height: m.height };
  } catch {
    return null; // HEIC u otro formato que sharp no lee: se usan las medidas del navegador
  }
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return fail("Entra en tu cuenta para subir la foto.", 401);
  if (!privateStorageReady()) return fail("Ahora mismo no se pueden subir fotos.", 503);

  const extra = (await getGiftExtras()).find((e) => e.key === "foto");
  if (!extra?.enabled) return fail("La foto impresa no está disponible ahora mismo.", 403);

  const recent = await db.giftPhoto.count({ where: { userId: session.user.id, createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
  if (recent >= DAILY_LIMIT) return fail("Has subido muchas fotos hoy. Prueba mañana o escríbenos.", 429);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("No ha llegado ninguna foto.");
  }
  const file = form.get("foto");
  if (!(file instanceof File) || file.size === 0) return fail("No ha llegado ninguna foto.");
  if (file.size > PHOTO_RULES.maxBytes) return fail("La foto pesa más de 20 MB. Prueba con otra.");
  const type = file.type || (/\.(heic|heif)$/i.test(file.name) ? "image/heic" : "");
  if (!EXT[type]) return fail("Sube una foto en JPG, PNG, WEBP o HEIC.");

  const buf = Buffer.from(await file.arrayBuffer());
  const measured = await dimensions(buf);
  const clientW = Number(form.get("width")) || 0;
  const clientH = Number(form.get("height")) || 0;
  const width = measured?.width ?? clientW;
  const height = measured?.height ?? clientH;
  if (!measured && type !== "image/heic" && type !== "image/heif") return fail("No hemos podido leer esa foto. Prueba con otra.");
  const quality = width && height ? photoQuality(width, height) : null;
  if (quality === "rechazada") {
    return fail(`La foto es demasiado pequeña para imprimirla bien (${width}×${height} px). Prueba con el original de tu móvil, no con una captura ni una foto reenviada.`);
  }

  const key = `regalos/${session.user.id}/${crypto.randomUUID()}.${EXT[type]}`;
  try {
    await uploadPrivate(key, buf, type);
  } catch (err) {
    console.error("[regalo] No se pudo subir la foto:", err);
    return fail("No se ha podido subir la foto. Inténtalo de nuevo.", 502);
  }
  const photo = await db.giftPhoto.create({
    data: { userId: session.user.id, key, fileName: file.name.slice(0, 200) || `foto.${EXT[type]}`, mimeType: type, size: file.size, width, height },
  });
  return Response.json({ ok: true, id: photo.id, width, height, quality });
}

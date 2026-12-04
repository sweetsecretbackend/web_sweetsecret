import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { readPrivate } from "@/lib/r2";

// Descarga de la foto de un regalo (solo admin), desde el almacén privado.
// Se sirve el original tal cual lo subió el cliente.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.isAdmin) return new Response("Solo la administración", { status: 403 });

  const { id } = await params;
  const photo = await db.giftPhoto.findUnique({ where: { id } });
  if (!photo) return new Response("No existe", { status: 404 });

  try {
    const file = await readPrivate(photo.key);
    const order = photo.orderId ? await db.order.findUnique({ where: { id: photo.orderId }, select: { number: true } }) : null;
    const ext = photo.key.split(".").pop();
    const name = order ? `foto-pedido-SS-${String(order.number).padStart(4, "0")}.${ext}` : photo.fileName;
    return new Response(file.body?.transformToWebStream(), {
      headers: {
        "Content-Type": file.contentType,
        ...(file.size ? { "Content-Length": String(file.size) } : {}),
        "Content-Disposition": `attachment; filename="${name.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("[regalo] No se pudo leer la foto", photo.key, err);
    return new Response("No se ha podido leer la foto", { status: 502 });
  }
}

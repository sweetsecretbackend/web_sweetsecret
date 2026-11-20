import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { uploadImage } from "@/lib/r2";
import { isPhotoFolder } from "@/lib/photos";

// Subida de fotos del modo edición y del panel de administración (solo admin).
// Va por una ruta y no por una Server Action porque estas limitan el cuerpo a
// 1 MB. El navegador ya manda la foto reducida (src/lib/upload-photo.ts), así
// que el tope es de seguridad. `folder`: sitio (por defecto), productos, cajas
// o biblioteca (la galería). La clave en R2 lleva el nombre del archivo.
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ["image/webp", "image/jpeg", "image/png", "image/avif"];

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.isAdmin) return Response.json({ error: "No autorizado." }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No llega ninguna foto." }, { status: 400 });
  if (!TYPES.includes(file.type)) return Response.json({ error: "Formato no admitido (usa JPG, PNG o WebP)." }, { status: 415 });
  if (file.size > MAX_BYTES) return Response.json({ error: "La foto pesa demasiado (máximo 10 MB)." }, { status: 413 });

  try {
    const folder = form?.get("folder");
    const url = await uploadImage(file, isPhotoFolder(folder) ? folder : "sitio");
    return Response.json({ url });
  } catch (err) {
    console.error("[subida]", err);
    return Response.json({ error: "No se pudo subir la foto. Inténtalo de nuevo." }, { status: 502 });
  }
}

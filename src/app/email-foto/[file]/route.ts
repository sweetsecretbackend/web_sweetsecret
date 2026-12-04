import { readPublic } from "@/lib/r2";

// Fotos de los emails (logo y miniaturas del pedido) servidas desde nuestro
// dominio, igual que las de la web pasan por /_next/image: así quien abre el
// correo nunca pide nada a Cloudflare, que en España cortan a ratos los
// bloqueos de LaLiga. Solo sirve las versiones para el correo (`email/` de R2,
// las crea `emailImage()` en src/lib/email.ts); cualquier otro nombre, 404.

const NAME = /^(logo-[0-9a-f]{16}\.png|foto-[0-9a-f]{16}\.jpg)$/;

// Son pocas y pequeñas (el logo, ~20 KB; cada miniatura, ~5 KB) y su nombre
// cambia si cambia la foto: se guardan en memoria para no ir a R2 cada vez.
const cache = new Map<string, { body: Uint8Array; contentType: string }>();
const CACHE_MAX = 300;

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!NAME.test(file)) return new Response("No existe", { status: 404 });

  let img = cache.get(file);
  if (!img) {
    try {
      img = await readPublic(`email/${file}`);
    } catch {
      return new Response("No existe", { status: 404 });
    }
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
    cache.set(file, img);
  }

  return new Response(img.body as BodyInit, {
    headers: {
      "Content-Type": img.contentType,
      "Content-Length": String(img.body.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

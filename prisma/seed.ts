// Contenido real definido por el negocio (ACTUALIDAD.md): las tres cajas
// prediseñadas con su descripción y su contenido previsto. Sin precio
// (lo pone la dueña desde /admin) y por encargo. Idempotente: no pisa lo
// que la admin ya haya editado.
//
//   npm run seed
import { config } from "dotenv";
config({ path: ".env.local" });
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const BOXES = [
  {
    slug: "care-and-cozy",
    name: "Care & Cozy",
    tagline: "Autocuidado y pequeños detalles, para ti o para una amiga.",
    description:
      "Una caja centrada en el autocuidado, el bienestar y los pequeños detalles para una misma o para regalar a una amiga.",
    personalizationEnabled: false,
    components: [
      "Vela",
      "Delicia gourmet",
      "Joya",
      "Mascarilla facial",
      "Aceite de masaje",
      "Matcha",
      "Accesorios de autocuidado",
    ],
  },
  {
    slug: "mom-and-baby",
    name: "Mom & Baby",
    tagline: "Para el embarazo, el nacimiento y las primeras visitas.",
    description:
      "Una caja pensada para acompañar el embarazo, el nacimiento y las primeras visitas al bebé.",
    personalizationEnabled: false,
    components: [
      "Vela",
      "Delicia gourmet",
      "Joya",
      "Aceite antiestrías",
      "Patucos",
      "Producto para el bebé",
    ],
  },
  {
    slug: "love-and-chill",
    name: "Love & Chill",
    tagline: "Para parejas, aniversarios y San Valentín.",
    description:
      "Una caja para parejas, aniversarios, San Valentín y ocasiones especiales.",
    personalizationEnabled: true,
    components: [
      "Vela",
      "Delicia gourmet",
      "Joya",
      "Mascarilla facial",
      "Aceite de masaje",
      "Juego para parejas",
    ],
  },
];

async function main() {
  for (const [i, box] of BOXES.entries()) {
    const existing = await db.boxType.findUnique({ where: { slug: box.slug } });
    if (existing) {
      console.log(`· ${box.name}: ya existe, no se toca`);
      continue;
    }
    await db.boxType.create({
      data: {
        slug: box.slug,
        name: box.name,
        tagline: box.tagline,
        description: box.description,
        price: null,
        stock: 0,
        allowBackorder: true,
        personalizationEnabled: box.personalizationEnabled,
        order: i,
        components: {
          create: box.components.map((name, order) => ({ name, order })),
        },
      },
    });
    console.log(`✓ ${box.name} creada (${box.components.length} componentes)`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

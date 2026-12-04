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

  // Packaging de «Crea tu regalo» (decisión de la dueña, 30-11-2026): los dos
  // con relleno y caja con lazo; el premium, con cierre magnético. El precio
  // es lo que se suma a los productos (el estándar, por definir: 0). Si ya
  // hay packaging, no se toca (lo gestiona la admin en /admin/regalos).
  if ((await db.giftPresentation.count()) === 0) {
    await db.giftPresentation.createMany({
      data: [
        { name: "Estándar", description: "Caja con lazo y relleno.", price: 0, order: 0 },
        { name: "Premium", description: "Caja rígida con cierre magnético, lazo y relleno.", price: 5, order: 1 },
      ],
    });
    console.log("✓ Packaging Estándar y Premium creados");
  } else {
    console.log("· Packaging: ya existe, no se toca");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

// Datos de DEMOSTRACIÓN para diseñar con contenido: productos, variantes,
// presentaciones de regalo, precios provisionales de las cajas, opciones
// de componentes y fotos de categoría (tomadas de public/, solo para
// pruebas). Todo queda en la base de datos y es editable desde /admin.
// Cada fila de demo usa un id fijo, así que se puede borrar de una vez.
//
//   npm run seed:demo -- --forzar           crea/actualiza la demo (PISA datos reales: ver abajo)
//   npm run seed:demo -- --forzar --remove  borra todo lo de demo
//
// Requiere haber ejecutado antes `npm run seed` (las cajas reales).
import { config } from "dotenv";
config({ path: ".env.local" });
if (process.env.SS_PRODUCCION) {
  console.error("La demo no se mete en producción: allí los productos los sube la dueña.");
  process.exit(1);
}
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

type DemoProduct = {
  id: string;
  name: string;
  description: string;
  tag?: string;
  /** slug de la categoría (ver CATEGORIES) */
  category: string;
  price: number;
  stock: number;
  isOffer?: boolean;
  imageUrl?: string;
  variants?: string[];
};

// Categorías de partida (la admin crea más desde /admin/categorias). Solo se
// crean si no existen: nunca pisan lo que la admin haya cambiado.
const CATEGORIES = [
  { slug: "velas-y-aromas", name: "Velas y aromas", color: "#dcc19e", intro: "Para llenar la casa de calma," },
  { slug: "joyas", name: "Joyas", color: "#c9c4da", intro: "Detalles que se quedan," },
  { slug: "delicias", name: "Delicias", color: "#e6bcb6", intro: "Para endulzar cualquier momento," },
];

const PRODUCTS: DemoProduct[] = [
  { id: id(1), name: "Vela de soja en tarro de cristal", description: "Cera de soja, mecha de algodón. Unas 40 horas de combustión.", tag: "Hecha a mano", category: "velas-y-aromas", price: 18.9, stock: 12, variants: ["Higo y vainilla", "Lavanda", "Algodón limpio"] },
  { id: id(2), name: "Mikado de ambiente", description: "Difusor de varillas para habitaciones pequeñas.", category: "velas-y-aromas", price: 16.5, stock: 6, variants: ["Flor de azahar", "Madera de cedro"] },
  { id: id(3), name: "Vela de masaje", description: "Se funde en un aceite tibio para la piel.", tag: "Novedad", category: "velas-y-aromas", price: 21, stock: 0 },
  { id: id(4), name: "Colgante flor con perla", description: "Plata de ley y perla cultivada.", category: "joyas", price: 34, stock: 4, imageUrl: "/joyas/joya-1.jpg" },
  { id: id(5), name: "Pendientes de aro finos", description: "Plata de ley bañada en oro.", tag: "Favorito", category: "joyas", price: 26, stock: 9, isOffer: true, imageUrl: "/joyas/joya-2.jpg" },
  { id: id(6), name: "Pulsera de eslabones", description: "Ajustable, acero inoxidable dorado.", category: "joyas", price: 22, stock: 7, imageUrl: "/joyas/joya-3.png", variants: ["Dorada", "Plateada"] },
  { id: id(7), name: "Bombones artesanos", description: "Caja de 9 bombones variados.", category: "delicias", price: 14.5, stock: 15, imageUrl: "/dulces/dulce-1.jpg" },
  { id: id(8), name: "Galletas de mantequilla", description: "Lata de galletas horneadas en pequeños lotes.", tag: "Para compartir", category: "delicias", price: 11.9, stock: 3, isOffer: true, imageUrl: "/dulces/dulce-2.jpg" },
];

// Presentaciones de la demo antigua: ya no se crean (el packaging real,
// Estándar y Premium, lo crea `npm run seed`); se siguen borrando si quedan.
const PRESENTATIONS = [{ id: id(101) }, { id: id(102) }];

// Precios, stock, ocasión, color y oferta provisionales de las cajas reales.
type BoxDemo = { price: number; stock: number; imageUrl?: string; occasion: string; tint: string; isOffer?: boolean };
const BOX_DEMO: Record<string, BoxDemo> = {
  "care-and-cozy": { price: 49.9, stock: 3, imageUrl: "/cajas/care&cozy.png", occasion: "Autocuidado", tint: "arena" },
  "mom-and-baby": { price: 54.9, stock: 0, imageUrl: "/cajas/mom&baby.png", occasion: "Embarazo y bebé", tint: "rosa", isOffer: true },
  "love-and-chill": { price: 59.9, stock: 0, imageUrl: "/caja2.jpeg", occasion: "Parejas", tint: "lavanda" },
};

// Opciones de demo para el componente "Joya" de cada caja.
const JOYA_OPTIONS = [
  { name: "Colgante flor con perla", imageUrl: "/joyas/joya-1.jpg" },
  { name: "Pendientes de aro", imageUrl: "/joyas/joya-2.jpg" },
  { name: "Pulsera de eslabones", imageUrl: "/joyas/joya-3.png" },
];

const SITE_IMAGES = [
  { key: "home.hero", url: "/caja_envuelta.jpg", alt: "Caja de regalo envuelta en papel de seda", focalX: 50, focalY: 50 },
  { key: "home.productos", url: "/joyas/joya-1.jpg", alt: "Colgante de plata con perla" },
  { key: "home.regalos", url: "/caja1.jpg", alt: "Caja de regalo abierta con su contenido" },
  { key: "home.cajas", url: "/caja2.jpeg", alt: "Tarjeta de agradecimiento sobre papel de seda" },
  { key: "home.crea", url: "/caja1.jpg", alt: "Caja de regalo abierta" },
  { key: "footer", url: "/caja_envuelta.jpg", alt: "Caja de regalo envuelta", focalY: 40 },
  { key: "tienda.hero", url: "/caja1.jpg", alt: "Caja abierta con vela, sales y una joya", focalY: 45 },
  { key: "regalos.intro", url: "/caja1.jpg", alt: "Caja de regalo abierta con su contenido" },
  { key: "regalos.crea", url: "/caja_envuelta.jpg", alt: "Caja de regalo envuelta en papel de seda" },
  { key: "cuenta", url: "/inicio-sesion.jpg", alt: "Caja en forma de corazón con rosas y bombones", focalX: 55, focalY: 55 },
];
// Posiciones que ya no existen en SITE_IMAGE_SLOTS (se limpian al sembrar).
const OLD_SITE_IMAGE_KEYS = ["intro.1", "intro.2", "intro.3", "categoria.velas-y-aromas", "categoria.joyas", "categoria.delicias"];

async function remove() {
  const productIds = PRODUCTS.map((p) => p.id);
  await db.product.deleteMany({ where: { id: { in: productIds } } });
  await db.giftPresentation.deleteMany({ where: { id: { in: PRESENTATIONS.map((p) => p.id) } } });
  await db.boxComponentOption.deleteMany({ where: { id: { startsWith: "00000000-0000-4000-8000-0000002" } } });
  for (const slug of Object.keys(BOX_DEMO)) {
    await db.boxType.updateMany({ where: { slug }, data: { price: null, stock: 0, imageUrl: null, occasion: null, tint: "arena", isOffer: false } });
  }
  await db.siteImage.deleteMany({ where: { key: { in: SITE_IMAGES.map((s) => s.key) } } });
  console.log("✓ Demo eliminada (las cajas reales quedan sin precio, stock ni foto).");
}

async function create() {
  const categoryIds = new Map<string, string>();
  for (const [order, c] of CATEGORIES.entries()) {
    const row = await db.category.upsert({ where: { slug: c.slug }, create: { ...c, order }, update: {} });
    categoryIds.set(c.slug, row.id);
  }
  console.log(`✓ ${CATEGORIES.length} categorías`);

  for (const [order, p] of PRODUCTS.entries()) {
    const data = {
      name: p.name,
      description: p.description,
      tag: p.tag ?? null,
      categoryId: categoryIds.get(p.category)!,
      price: p.price,
      stock: p.stock,
      isOffer: p.isOffer ?? false,
      imageUrl: p.imageUrl ?? null,
      order,
    };
    await db.product.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });
    await db.productVariant.deleteMany({ where: { productId: p.id } });
    if (p.variants?.length) {
      await db.productVariant.createMany({
        data: p.variants.map((name, i) => ({ productId: p.id, name, order: i })),
      });
    }
  }
  console.log(`✓ ${PRODUCTS.length} productos`);

  await db.giftPresentation.deleteMany({ where: { id: { in: PRESENTATIONS.map((p) => p.id) } } });

  let optionN = 200;
  for (const [slug, demo] of Object.entries(BOX_DEMO)) {
    const box = await db.boxType.findUnique({ where: { slug }, include: { components: true } });
    if (!box) {
      console.log(`· ${slug}: no existe (ejecuta antes npm run seed)`);
      continue;
    }
    await db.boxType.update({ where: { id: box.id }, data: { ...demo, isOffer: demo.isOffer ?? false } });
    const joya = box.components.find((c) => c.name === "Joya");
    if (joya) {
      for (const [order, { name, imageUrl }] of JOYA_OPTIONS.entries()) {
        const oid = id(++optionN);
        await db.boxComponentOption.upsert({
          where: { id: oid },
          create: { id: oid, componentId: joya.id, name, order, imageUrl },
          update: { componentId: joya.id, name, order },
        });
      }
    }
  }
  console.log("✓ Precios, stock, fotos y opciones de «Joya» en las cajas");

  await db.siteImage.deleteMany({ where: { key: { in: OLD_SITE_IMAGE_KEYS } } });
  // Solo rellena las posiciones vacías: nunca pisa una foto que la admin ya
  // haya puesto desde el modo edición.
  let added = 0;
  for (const img of SITE_IMAGES) {
    if (await db.siteImage.findUnique({ where: { key: img.key } })) continue;
    await db.siteImage.create({ data: img });
    added++;
  }
  console.log(`✓ Imágenes del sitio: ${added} nuevas, ${SITE_IMAGES.length - added} ya estaban (no se tocan)`);
}

// PELIGRO: la demo reutiliza ids fijos que ya usan productos reales de la
// base local (la dueña editó productos de la demo, p. ej. «Ceras perfumadas
// Jasmine» es id(1)), y crear la demo los PISA; también pisa precio, stock y
// foto de las cajas, y --remove borra imágenes del sitio. Solo con --forzar.
if (!process.argv.includes("--forzar")) {
  console.error("seed:demo pisa productos y cajas reales de esta base. Si de verdad quieres hacerlo: npm run seed:demo -- --forzar [--remove]");
  process.exit(1);
}
(process.argv.includes("--remove") ? remove() : create())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

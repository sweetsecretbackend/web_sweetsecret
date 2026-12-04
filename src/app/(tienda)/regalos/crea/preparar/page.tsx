import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getGiftExtras, getPackagings } from "@/lib/gift-server";
import { Constructor, type GiftStepCategory } from "@/components/crea/Constructor";

export const metadata: Metadata = { title: "Prepara tu regalo · Sweet Secret" };

// El constructor de «Crea tu regalo»: solo los pasos (sin pie). Una
// categoría por paso, como mucho una pieza de cada; luego el packaging y los
// extras. Los productos son los de la tienda, con su stock: los agotados se
// ven, apagados, para que no pase en silencio.
export default async function PrepararPage() {
  const [categories, packagings, extras, session] = await Promise.all([
    db.category.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      include: {
        products: {
          where: { isActive: true },
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          include: { variants: { orderBy: { order: "asc" } } },
        },
      },
    }),
    getPackagings(),
    getGiftExtras(),
    auth.api.getSession({ headers: await headers() }),
  ]);

  // Una categoría sin ningún producto no es un paso (no hay nada que enseñar).
  const steps: GiftStepCategory[] = categories
    .filter((c) => c.products.length > 0)
    .map((c) => ({
      id: c.id,
      name: c.name,
      intro: c.intro,
      color: c.color,
      products: c.products.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: Number(p.price),
        stock: p.stock,
        imageUrl: p.imageUrl,
        variants: p.variants.map((v) => ({ id: v.id, name: v.name })),
      })),
    }));

  return (
    <div className="flex-1 bg-crema">
      <Constructor steps={steps} packagings={packagings} extras={extras} signedIn={!!session} />
    </div>
  );
}

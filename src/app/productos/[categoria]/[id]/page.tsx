import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { categoryFromSlug } from "@/lib/catalog";
import { serializeProduct } from "@/lib/serialize";
import { formatEuros } from "@/lib/format";
import { AddProductToCart } from "./AddProductToCart";

async function getProduct(id: string) {
  // Un id que no es UUID no existe: evita un error de Postgres al consultar.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const row = await db.product.findUnique({ where: { id }, include: { variants: true } });
  return row && row.isActive ? serializeProduct(row) : null;
}

export async function generateMetadata({ params }: PageProps<"/productos/[categoria]/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  return { title: product ? `${product.name} · Sweet Secret` : "Sweet Secret" };
}

export default async function ProductPage({ params }: PageProps<"/productos/[categoria]/[id]">) {
  const { categoria, id } = await params;
  const product = await getProduct(id);
  const category = categoryFromSlug(categoria);
  if (!product || !category || product.category !== category.slug) notFound();

  const soldOut = product.stock === 0;

  return (
    <article className="muro md:grid-cols-12">
      <div className={`pieza relative aspect-square md:col-span-7 md:aspect-auto md:min-h-[560px] ${!product.imageUrl && soldOut ? "pieza-bizcocho" : "pieza-estano"}`}>
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 768px) 58vw, 100vw"
            className={`foto-pieza object-cover ${soldOut ? "opacity-60 grayscale-[40%]" : ""}`}
          />
        ) : (
          <div aria-hidden className={`absolute inset-0 ${soldOut ? "" : "mosaico"}`} />
        )}
        {product.isOffer && !soldOut && (
          <span className="absolute left-0 top-0 rounded-br-[var(--radius-pieza)] bg-naranja px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-estano">
            Oferta
          </span>
        )}
      </div>

      <div className="muro content-start md:col-span-5">
        <Link
          href={`/productos/${category.slug}`}
          className="pieza pieza-estano pieza-enlace flex h-14 items-center gap-2 px-5 text-[15px] font-semibold"
        >
          <ArrowLeft aria-hidden className="size-4" /> {category.name}
        </Link>

        <div className={`pieza grid gap-4 p-6 md:p-8 ${soldOut ? "pieza-bizcocho" : "pieza-miel"}`}>
          {product.tag && <p className="text-[13px] font-semibold">{product.tag}</p>}
          <h1 className="text-[36px] leading-[1.05] md:text-[44px]">{product.name}</h1>
          <p className="cifra text-2xl font-semibold">{formatEuros(product.price)}</p>
        </div>

        {product.description && (
          <div className="pieza pieza-estano p-6 md:p-8">
            <p className="max-w-[60ch] text-[16px] leading-relaxed">{product.description}</p>
          </div>
        )}

        <AddProductToCart product={product} />
      </div>
    </article>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { serializeProduct } from "@/lib/serialize";
import { AddToCartButton } from "@/components/AddToCartButton";
import { SortSelect } from "@/components/SortSelect";

const PAGE_SIZE = 12;

const SORTS = {
  newest: { createdAt: "desc" },
  price_asc: { price: "asc" },
  price_desc: { price: "desc" },
} as const;

type SortKey = keyof typeof SORTS;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; page?: string }>;
}) {
  const params = await searchParams;
  const sort: SortKey = params.sort && params.sort in SORTS
    ? (params.sort as SortKey)
    : "newest";
  const page = Math.max(1, Number(params.page) || 1);
  const from = (page - 1) * PAGE_SIZE;

  let products: Prisma.ProductGetPayload<object>[];
  let total: number;
  let error: string | null = null;

  try {
    [products, total] = await Promise.all([
      db.product.findMany({
        where: { isActive: true },
        orderBy: SORTS[sort],
        skip: from,
        take: PAGE_SIZE,
      }),
      db.product.count({ where: { isActive: true } }),
    ]);
  } catch (err) {
    products = [];
    total = 0;
    error = err instanceof Error ? err.message : "Error desconocido";
  }
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rangeStart = total === 0 ? 0 : from + 1;
  const rangeEnd = Math.min(total, from + PAGE_SIZE);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
      <section
        className="mb-6 rounded-2xl px-8 py-8"
        style={{
          background:
            "linear-gradient(135deg, #f0d5c7 0%, #eccbb8 55%, #e3bda6 100%)",
        }}
      >
        <h1 className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold text-[#423a2c]">
          Catálogo
        </h1>
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[#8a563e]">
          Descubre nuestra selección de productos pensados para ti y para los
          tuyos ♥
        </p>
      </section>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#6b5f52]">
          {total === 0
            ? "No hay productos publicados."
            : `Mostrando ${rangeStart}-${rangeEnd} de ${total} productos`}
        </p>
        <SortSelect current={sort} />
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No se pudo cargar el catálogo: {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products?.map((p, index) => {
          const product = serializeProduct(p);
          return (
          <div
            key={product.id}
            className="flex flex-col overflow-hidden rounded-xl border border-[#e4dbd3] bg-[#fffefa] transition hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(90,65,45,0.08)]"
          >
            <div className="relative aspect-square w-full bg-[#f5ede3]">
              {product.imageUrl && (
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 90vw"
                  className="object-cover"
                  priority={index === 0}
                />
              )}
            </div>
            <div className="flex flex-1 flex-col p-3.5">
              {product.category && (
                <span className="mb-1.5 text-[11px] font-medium tracking-wide text-[#9b7259]">
                  {product.category.toUpperCase()}
                </span>
              )}
              <h2 className="mb-3 font-[family-name:var(--font-cormorant)] text-lg text-[#40382d]">
                {product.name}
              </h2>
              <div className="mt-auto flex items-center justify-between">
                <span className="text-[15px] font-semibold text-[#40382d]">
                  {product.price.toFixed(2)} €
                </span>
                <AddToCartButton product={product} />
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <PageLink
            page={page - 1}
            sort={sort}
            disabled={page <= 1}
            label="Anterior"
          />
          <span className="text-[#8a7a6a]">
            Página {page} de {totalPages}
          </span>
          <PageLink
            page={page + 1}
            sort={sort}
            disabled={page >= totalPages}
            label="Siguiente"
          />
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-6 rounded-2xl bg-[#f0d5c7] px-8 py-5 sm:grid-cols-4">
        <TrustItem title="Envíos rápidos" subtitle="24/48h" />
        <TrustItem title="Pago seguro" subtitle="100% protegido" />
        <TrustItem title="Hecho con cariño" subtitle="Seleccionamos cada detalle" />
        <TrustItem
          title="Atención personalizada"
          subtitle="Te ayudamos en lo que necesites"
        />
      </div>
    </div>
  );
}

function TrustItem({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-[#40382d]">{title}</p>
      <p className="text-xs text-[#786b61]">{subtitle}</p>
    </div>
  );
}

function PageLink({
  page,
  sort,
  disabled,
  label,
}: {
  page: number;
  sort: SortKey;
  disabled: boolean;
  label: string;
}) {
  if (disabled) {
    return (
      <span className="cursor-not-allowed rounded-lg border border-[#e4dbd3] px-4 py-2 text-[#c9bcae]">
        {label}
      </span>
    );
  }

  return (
    <Link
      href={`/?sort=${sort}&page=${page}`}
      className="rounded-lg border border-[#dbcfc5] px-4 py-2 text-[#514539] transition hover:bg-[#faf3ee]"
    >
      {label}
    </Link>
  );
}

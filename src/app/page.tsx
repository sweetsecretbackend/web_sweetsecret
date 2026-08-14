import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { serializeProduct } from "@/lib/serialize";
import { AddToCartButton } from "@/components/AddToCartButton";
import { SortSelect } from "@/components/SortSelect";
import { HeroCarousel } from "@/components/HeroCarousel";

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
  searchParams: Promise<{ sort?: string; page?: string; category?: string }>;
}) {
  const params = await searchParams;
  const sort: SortKey = params.sort && params.sort in SORTS
    ? (params.sort as SortKey)
    : "newest";
  const category = params.category?.trim() || "";
  const page = Math.max(1, Number(params.page) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(category ? { category } : {}),
  };

  let products: Prisma.ProductGetPayload<object>[];
  let total: number;
  let categories: string[];
  let heroItems: { imageUrl: string; name: string; note: string | null; category: string | null }[];
  let error: string | null = null;

  try {
    const [productsResult, totalResult, categoryRows, heroProducts] = await Promise.all([
      db.product.findMany({
        where,
        orderBy: SORTS[sort],
        skip: from,
        take: PAGE_SIZE,
      }),
      db.product.count({ where }),
      db.product.findMany({
        where: { isActive: true, category: { not: null } },
        select: { category: true },
        distinct: ["category"],
        orderBy: { category: "asc" },
      }),
      db.product.findMany({
        where: { isActive: true, imageUrl: { not: null } },
        select: { imageUrl: true, name: true, note: true, category: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);
    products = productsResult;
    total = totalResult;
    categories = categoryRows
      .map((c) => c.category)
      .filter((c): c is string => !!c);
    heroItems = heroProducts.map((p) => ({
      imageUrl: p.imageUrl as string,
      name: p.name,
      note: p.note,
      category: p.category,
    }));
  } catch (err) {
    products = [];
    total = 0;
    categories = [];
    heroItems = [];
    error = err instanceof Error ? err.message : "Error desconocido";
  }
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rangeStart = total === 0 ? 0 : from + 1;
  const rangeEnd = Math.min(total, from + PAGE_SIZE);

  return (
    <div className="w-full flex-1">
      {/* Hero: "Cada lazo cuenta una historia" */}
      <section className="mx-auto flex min-h-[calc(100dvh-96px)] w-full max-w-6xl px-4 py-8 sm:min-h-[calc(100dvh-128px)] sm:items-center sm:py-20">
        <div className="flex w-full flex-col sm:grid sm:grid-cols-2 sm:items-center sm:gap-12">
          <div>
            <span className="mb-2 block text-[10px] font-medium uppercase tracking-[0.14em] text-[#c97e74] sm:mb-4 sm:text-xs">
              Estudio de cajas de regalo · piezas hechas a mano
            </span>
            <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold leading-[1.06] text-[#423a2c] sm:text-5xl">
              Cada lazo
              <br />
              cuenta <span className="italic text-[#c97e74]">una historia.</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6b5f52] sm:mt-6 sm:text-[15px]">
              Diseñamos cajas de regalo pensadas al detalle: colores suaves,
              productos elegidos y un mensaje que se siente como tuyo. Con la
              calma de quien sabe que el cuidado también se envuelve.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 rounded-full bg-[#40382d] px-4 py-2.5 text-xs text-white transition hover:bg-[#c97e74] sm:px-7 sm:py-3.5 sm:text-sm"
              >
                Explorar cajas →
              </a>
              <a
                href="#nosotras"
                className="inline-flex items-center rounded-full border border-[#e4dbd3] px-4 py-2.5 text-xs text-[#40382d] transition hover:border-[#c97e74] sm:px-7 sm:py-3.5 sm:text-sm"
              >
                Conóceme
              </a>
            </div>
          </div>

          {/* Flexible spacer: on mobile it absorbs whatever vertical space
              the carousel image *doesn't* use, so the text block above stays
              pinned at a fixed height instead of re-centering every time the
              image's aspect ratio changes. Not used in the sm+ grid layout. */}
          <div aria-hidden className="min-h-4 flex-1 sm:hidden" />

          <div className="mx-auto w-[78%] sm:w-full">
            <HeroCarousel items={heroItems} />
          </div>
        </div>
      </section>

      {/* Catálogo */}
      <section id="catalogo" className="scroll-mt-20 border-t border-[#eee7df] px-4 py-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[18ch] font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#423a2c] sm:text-4xl">
              Encuentra el regalo perfecto para cada ocasión.
            </h2>
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <CategoryPill label="Todas" active={!category} href={buildFilterHref(sort, "")} />
                {categories.map((c) => (
                  <CategoryPill
                    key={c}
                    label={c}
                    active={category === c}
                    href={buildFilterHref(sort, c)}
                  />
                ))}
              </div>
            )}
          </div>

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

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {products?.map((p, index) => {
              const product = serializeProduct(p);
              return (
                <div
                  key={product.id}
                  className="group relative flex flex-col rounded-xl border border-[#e4dbd3] bg-[#fffefa] shadow-[0_10px_25px_-15px_rgba(90,65,45,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-16px_rgba(90,65,45,0.4)]"
                >
                  {product.note && (
                    <div className="pointer-events-none absolute -top-3 right-3 z-10 max-w-[65%] translate-y-1.5 rotate-[-5deg] border border-[#ddbf66] bg-[#f3e3a0] px-3 py-1.5 text-xs italic leading-snug text-[#5c4a1e] opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
                      style={{ borderRadius: "3px 9px 9px 3px" }}
                    >
                      {product.note}
                    </div>
                  )}
                  <div className="relative aspect-square w-full overflow-hidden rounded-t-xl bg-[#f5ede3]">
                    {product.imageUrl && (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 45vw"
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
                    <h3 className="mb-3 font-[family-name:var(--font-cormorant)] text-lg text-[#40382d]">
                      {product.name}
                    </h3>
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
                category={category}
                disabled={page <= 1}
                label="Anterior"
              />
              <span className="text-[#8a7a6a]">
                Página {page} de {totalPages}
              </span>
              <PageLink
                page={page + 1}
                sort={sort}
                category={category}
                disabled={page >= totalPages}
                label="Siguiente"
              />
            </div>
          )}

        </div>
      </section>

      {/* Sobre mí */}
      <section id="nosotras" className="scroll-mt-20 bg-[#f0d5c7] px-4 py-10 text-center sm:py-14">
        <div className="mx-auto flex w-full max-w-xl flex-col items-center">
          <span className="mb-3 block text-xs font-medium uppercase tracking-[0.14em] text-[#8a563e]">
            Sobre Sweet Secret
          </span>
          <blockquote className="font-[family-name:var(--font-cormorant)] text-xl italic leading-snug text-[#423a2c] sm:text-2xl">
            &ldquo;Cuidar de alguien también es saber envolverlo con
            intención.&rdquo;
          </blockquote>
          <p className="mx-auto mt-4 max-w-[52ch] text-sm leading-relaxed text-[#6b5136]">
            Cada caja de Sweet Secret Atelier se prepara a mano, eligiendo con
            cariño cada producto que va dentro, para que quien la reciba sienta
            que ha sido pensada solo para ella.
          </p>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="scroll-mt-20 border-t border-[#e3c4ab] bg-[#f0d5c7] px-4 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-start justify-between gap-8">
          <div>
            <Image
              src="/logo.png"
              alt="Sweet Secret Atelier"
              width={48}
              height={48}
              className="h-11 w-11 rounded-full object-cover"
            />
            <p className="mt-3 max-w-[32ch] text-[13px] font-light text-[#8a7a6a]">
              Cajas de regalo personalizadas, envueltas con cariño y atención
              al detalle.
            </p>
          </div>

          <div className="flex flex-wrap gap-10">
            <div>
              <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.1em] text-[#a99486]">
                Explorar
              </h3>
              <div className="flex flex-col gap-2 text-sm text-[#514539]">
                <Link href="#catalogo" className="hover:text-[#c97e74]">
                  Catálogo
                </Link>
                <Link href="#nosotras" className="hover:text-[#c97e74]">
                  Sobre mí
                </Link>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.1em] text-[#a99486]">
                Contacto
              </h3>
              <div className="flex flex-col gap-2 text-sm text-[#514539]">
                <a
                  href="https://www.instagram.com/sweetsecret.atelier"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#c97e74]"
                >
                  @sweetsecret.atelier
                </a>
                <span className="italic text-[#a99486]">
                  Email: Próximamente
                </span>
                <span className="italic text-[#a99486]">
                  WhatsApp: Próximamente
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-6 w-full max-w-6xl border-t border-[#eee7df] pt-4 text-center text-xs text-[#a99486]">
          © Sweet Secret Atelier — hecho a mano, con cariño.
        </p>
      </section>
    </div>
  );
}

function buildFilterHref(sort: SortKey, category: string) {
  const qs = new URLSearchParams();
  if (sort !== "newest") qs.set("sort", sort);
  if (category) qs.set("category", category);
  const query = qs.toString();
  return `/${query ? `?${query}` : ""}#catalogo`;
}

function CategoryPill({
  label,
  active,
  href,
}: {
  label: string;
  active: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-4 py-2 text-sm transition ${
        active
          ? "border-[#c97e74] bg-[#faf3ee] text-[#40382d]"
          : "border-[#dfd4cb] text-[#514539] hover:border-[#c97e74]"
      }`}
    >
      {label}
    </Link>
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
  category,
  disabled,
  label,
}: {
  page: number;
  sort: SortKey;
  category: string;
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

  const qs = new URLSearchParams();
  qs.set("sort", sort);
  qs.set("page", String(page));
  if (category) qs.set("category", category);

  return (
    <Link
      href={`/?${qs.toString()}#catalogo`}
      className="rounded-lg border border-[#dbcfc5] px-4 py-2 text-[#514539] transition hover:bg-[#faf3ee]"
    >
      {label}
    </Link>
  );
}

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { serializeProduct } from "@/lib/serialize";
import { AdminCatalogClient } from "@/components/admin/AdminCatalogClient";

const PAGE_SIZE = 5;

export default async function AdminCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    status?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;

  const q = params.q?.trim() ?? "";
  const category = params.category ?? "";
  const status = params.status ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const where: Prisma.ProductWhereInput = {};
  if (q) where.name = { contains: q, mode: "insensitive" };
  if (category) where.category = category;
  if (status === "published") where.isActive = true;
  if (status === "draft") where.isActive = false;

  let products: Prisma.ProductGetPayload<object>[] = [];
  let total = 0;
  let error: string | null = null;

  try {
    [products, total] = await Promise.all([
      db.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: from,
        take: PAGE_SIZE,
      }),
      db.product.count({ where }),
    ]);
  } catch (err) {
    error = err instanceof Error ? err.message : "Error desconocido";
  }

  const allProducts = await db.product.findMany({
    select: { stock: true, category: true },
  });

  const totalProducts = allProducts.length;
  const totalStock = allProducts.reduce((sum, p) => sum + p.stock, 0);
  const categories = Array.from(
    new Set(allProducts.map((p) => p.category).filter((c): c is string => !!c)),
  ).sort();

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rangeStart = total === 0 ? 0 : from + 1;
  const rangeEnd = Math.min(total, from + PAGE_SIZE);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
        Catálogo
      </h1>
      <p className="mt-1 text-sm text-[#8a7a6a]">
        Gestiona tus productos, añade nuevos artículos o edita los existentes.
      </p>

      <AdminCatalogClient
        products={products.map(serializeProduct)}
        error={error}
        categories={categories}
        stats={{
          totalProducts,
          totalCategories: categories.length,
          totalStock,
        }}
        filters={{ q, category, status }}
        pagination={{ page, totalPages, rangeStart, rangeEnd, total }}
      />
    </div>
  );
}

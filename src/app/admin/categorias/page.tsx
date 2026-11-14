import type { Metadata } from "next";
import { db } from "@/lib/db";
import { serializeCategory } from "@/lib/serialize";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata: Metadata = { title: "Categorías" };

export default async function AdminCategoriesPage() {
  const rows = await db.category.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return <CategoryManager categories={rows.map((c) => ({ ...serializeCategory(c), products: c._count.products }))} />;
}

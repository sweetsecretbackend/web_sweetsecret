import type { Product as PrismaProduct } from "@/generated/prisma/client";
import type { Product } from "@/lib/types";

// Prisma returns Decimal fields as Decimal.js instances, not plain numbers,
// which breaks arithmetic (totals, Stripe unit_amount, etc.) unless converted.
export function serializeProduct(p: PrismaProduct): Product {
  return { ...p, price: Number(p.price) };
}

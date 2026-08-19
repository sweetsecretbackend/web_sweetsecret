import type {
  BoxType as PrismaBoxType,
  Ingredient as PrismaIngredient,
} from "@/generated/prisma/client";
import type { BoxType, Ingredient } from "@/lib/types";

// Prisma returns Decimal fields as Decimal.js instances, not plain numbers,
// which breaks arithmetic (totals, Stripe unit_amount, etc.) unless converted.
export function serializeBoxType(b: PrismaBoxType): BoxType {
  return { ...b, basePrice: Number(b.basePrice) };
}

export function serializeIngredient(i: PrismaIngredient): Ingredient {
  return { ...i, extraPrice: Number(i.extraPrice) };
}

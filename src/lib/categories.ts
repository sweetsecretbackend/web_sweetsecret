import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { serializeCategory } from "@/lib/serialize";

/** Categorías de producto en su orden (el de la tienda). Una consulta por petición. */
export const getCategories = cache(async () =>
  (await db.category.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] })).map(serializeCategory),
);

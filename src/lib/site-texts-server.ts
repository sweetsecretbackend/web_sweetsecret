import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { SITE_TEXTS, isSiteTextKey, type SiteTexts } from "@/lib/site-texts";

// Todos los textos del sitio: los guardados por la admin y, para el resto, el
// texto por defecto. Una sola consulta por petición.
export const getSiteTexts = cache(async (): Promise<SiteTexts> => {
  const texts = Object.fromEntries(Object.entries(SITE_TEXTS).map(([k, v]) => [k, v.default])) as SiteTexts;
  const rows = await db.siteText.findMany();
  for (const row of rows) if (isSiteTextKey(row.key)) texts[row.key] = row.value;
  return texts;
});

import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { SiteImageKey } from "@/lib/catalog";

export interface SiteImageData {
  url: string;
  alt: string;
  focalX: number;
  focalY: number;
  zoom: number;
}

// Una sola consulta por petición, compartida entre layout y páginas.
export const getSiteImages = cache(async (): Promise<Partial<Record<SiteImageKey, SiteImageData>>> => {
  const rows = await db.siteImage.findMany();
  return Object.fromEntries(
    rows.map((r) => [r.key, { url: r.url, alt: r.alt, focalX: r.focalX, focalY: r.focalY, zoom: r.zoom }]),
  );
});

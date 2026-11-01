import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/CatalogPage";

export const metadata: Metadata = { title: "Productos · Sweet Secret" };

export default function ProductosPage() {
  return <CatalogPage category={null} />;
}

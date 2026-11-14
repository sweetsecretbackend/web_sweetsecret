import type { BoxTint } from "@/lib/catalog";

// Lo que mandan los formularios del panel de administración a sus acciones
// (src/app/admin/actions.ts). Los precios van como se escriben («12,50») y
// se validan en el servidor. Las filas que ya existen llevan su `id` (así se
// conservan: la cesta guarda la variante u opción elegida por id).

export interface NamedRow {
  id?: string;
  name: string;
}

export interface ProductInput {
  id?: string;
  name: string;
  description: string;
  tag: string;
  categoryId: string;
  price: string;
  stock: number;
  isOffer: boolean;
  isActive: boolean;
  imageUrl: string | null;
  variants: NamedRow[];
}

export interface CategoryInput {
  id?: string;
  name: string;
  /** Hexadecimal (#dcc19e). */
  color: string;
  /** Frase de su tanda en la tienda. */
  intro: string;
}

export interface BoxOptionInput extends NamedRow {
  /** Foto de la opción (lo que el cliente ve al elegir). */
  imageUrl: string | null;
}

export interface BoxComponentInput extends NamedRow {
  /** Vacío = componente fijo; con opciones, el cliente elige una. */
  options: BoxOptionInput[];
}

export interface BoxInput {
  id?: string;
  name: string;
  occasion: string;
  tagline: string;
  description: string;
  /** Vacío = sin precio todavía («Próximamente», no se puede comprar). */
  price: string;
  stock: number;
  allowBackorder: boolean;
  isOffer: boolean;
  tint: BoxTint;
  personalizationEnabled: boolean;
  isActive: boolean;
  imageUrl: string | null;
  components: BoxComponentInput[];
}

export type SaveResult = { ok: true; id: string } | { ok: false; error: string; field?: string };
export type ActionResult = { ok: true } | { ok: false; error: string };

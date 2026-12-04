import type { BoxTint } from "@/lib/catalog";

// ── Catálogo (versiones serializables de los modelos Prisma) ──────────

export interface ProductVariant {
  id: string;
  name: string;
}

/** Categoría de producto, como la ve la tienda. */
export interface Category {
  id: string;
  slug: string;
  name: string;
  /** Hexadecimal (#dcc19e): el sombreado de sus tarjetas y su ficha. */
  color: string;
  /** Frase de su tanda en la tienda. */
  intro: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  tag: string | null;
  category: Pick<Category, "slug" | "name" | "color">;
  price: number;
  stock: number;
  isOffer: boolean;
  isActive: boolean;
  imageUrl: string | null;
  variants: ProductVariant[];
}

export interface BoxComponentOption {
  id: string;
  name: string;
  imageUrl: string | null;
}

export interface BoxComponent {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  // Vacío = componente fijo; con opciones = el cliente elige una.
  options: BoxComponentOption[];
}

export interface BoxType {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  occasion: string | null;
  price: number | null;
  stock: number;
  isOffer: boolean;
  tint: BoxTint;
  allowBackorder: boolean;
  personalizationEnabled: boolean;
  imageUrl: string | null;
  isActive: boolean;
}

export interface BoxTypeDetail extends BoxType {
  components: BoxComponent[];
}

export interface GiftPresentation {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
}

// ── Cesta ─────────────────────────────────────────────────────────────

// Lo que el servidor necesita para revalidar una línea (precio, stock y
// opciones se recalculan siempre contra la base de datos).
export type CartLinePayload =
  | { kind: "product"; productId: string; variantId: string | null }
  | {
      kind: "box";
      boxTypeId: string;
      choices: { componentId: string; optionId: string }[];
      // Solo cajas personalizables (Love & Chill): extras opcionales.
      dedication?: string;
      photoId?: string;
    }
  | {
      kind: "custom";
      // Como mucho uno de cada categoría.
      items: { productId: string; variantId: string | null }[];
      // El packaging (siempre uno).
      presentationId: string;
      dedication?: string;
      // Foto subida para imprimir (GiftPhoto).
      photoId?: string;
    };

// Línea de texto que se muestra en la cesta y se guarda en el pedido.
export interface SelectionLabel {
  label: string;
  value: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  province: string;
  country: string;
}

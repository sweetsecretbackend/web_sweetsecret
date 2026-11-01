import type {
  BoxType as PrismaBoxType,
  BoxComponent as PrismaBoxComponent,
  BoxComponentOption as PrismaBoxComponentOption,
  GiftPresentation as PrismaGiftPresentation,
  Product as PrismaProduct,
  ProductVariant as PrismaProductVariant,
} from "@/generated/prisma/client";
import { categoryFromDb } from "@/lib/catalog";
import type { BoxType, BoxTypeDetail, GiftPresentation, Product } from "@/lib/types";

// Prisma devuelve los Decimal como instancias de Decimal.js, no como
// números: hay que convertirlos antes de operar o pasarlos a componentes cliente.

export function serializeProduct(
  p: PrismaProduct & { variants?: PrismaProductVariant[] },
): Product {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    tag: p.tag,
    category: categoryFromDb(p.category).slug,
    price: Number(p.price),
    stock: p.stock,
    isOffer: p.isOffer,
    isActive: p.isActive,
    imageUrl: p.imageUrl,
    variants: (p.variants ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((v) => ({ id: v.id, name: v.name })),
  };
}

export function serializeBoxType(b: PrismaBoxType): BoxType {
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    tagline: b.tagline,
    description: b.description,
    price: b.price === null ? null : Number(b.price),
    stock: b.stock,
    allowBackorder: b.allowBackorder,
    personalizationEnabled: b.personalizationEnabled,
    imageUrl: b.imageUrl,
    isActive: b.isActive,
  };
}

export function serializeBoxTypeDetail(
  b: PrismaBoxType & {
    components: (PrismaBoxComponent & { options: PrismaBoxComponentOption[] })[];
  },
): BoxTypeDetail {
  return {
    ...serializeBoxType(b),
    components: b.components
      .slice()
      .sort((x, y) => x.order - y.order)
      .map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        imageUrl: c.imageUrl,
        options: c.options
          .slice()
          .sort((x, y) => x.order - y.order)
          .map((o) => ({ id: o.id, name: o.name, imageUrl: o.imageUrl })),
      })),
  };
}

export function serializeGiftPresentation(g: PrismaGiftPresentation): GiftPresentation {
  return {
    id: g.id,
    name: g.name,
    description: g.description,
    price: Number(g.price),
    imageUrl: g.imageUrl,
  };
}

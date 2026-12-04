import "server-only";
import { db } from "@/lib/db";
import { getGiftExtras } from "@/lib/gift-server";
import { cleanDedication } from "@/lib/gift";
import type { CartLinePayload, SelectionLabel } from "@/lib/types";

// Línea tal y como llega del cliente: qué quiere y cuántas veces. Nada de
// precios: se calculan aquí, siempre contra la base de datos.
export interface CheckoutLine {
  payload: CartLinePayload;
  quantity: number;
}

export interface PricedLine {
  kind: "PRODUCT" | "BOX" | "CUSTOM_GIFT";
  productId: string | null;
  boxTypeId: string | null;
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  selections: SelectionLabel[];
  backorder: boolean;
  // Regalo personalizado: sus productos (para descontar su stock al pagar).
  itemProductIds?: string[];
  // Personalización (regalo personalizado o caja personalizable). Viajan
  // aparte en la metadata de Stripe (la dedicatoria no se puede recortar).
  dedication?: string;
  photoId?: string;
}

type PricingResult =
  | { ok: true; lines: PricedLine[]; subtotal: number }
  | { ok: false; message: string };

const MAX_QUANTITY = 99;
// Un regalo personalizado lleva como mucho una pieza por categoría; esto es
// solo un tope de seguridad.
const MAX_CUSTOM_ITEMS = 20;

/** `userId`: quien compra (una foto subida solo vale para quien la subió).
 *  Sin él (revisión de la cesta sin sesión) no se comprueba la dueña. */
export async function priceCartLines(lines: CheckoutLine[], userId?: string | null): Promise<PricingResult> {
  const fail = (message: string): PricingResult => ({ ok: false, message });

  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_QUANTITY) {
      return fail("Hay una cantidad no válida en la cesta.");
    }
    if (!line.payload || !["product", "box", "custom"].includes(line.payload.kind)) {
      return fail("Hay una línea no válida en la cesta.");
    }
    if (
      line.payload.kind === "custom" &&
      (!Array.isArray(line.payload.items) ||
        line.payload.items.length === 0 ||
        line.payload.items.length > MAX_CUSTOM_ITEMS)
    ) {
      return fail("Tu regalo personalizado necesita al menos un producto.");
    }
  }

  // Cargar todo lo referenciado de una vez.
  const productIds = new Set<string>();
  const boxIds = new Set<string>();
  const presentationIds = new Set<string>();
  const photoIds = new Set<string>();
  for (const { payload } of lines) {
    if ((payload.kind === "custom" || payload.kind === "box") && typeof payload.photoId === "string" && payload.photoId) {
      photoIds.add(payload.photoId);
    }
    if (payload.kind === "product") productIds.add(payload.productId);
    if (payload.kind === "box") boxIds.add(payload.boxTypeId);
    if (payload.kind === "custom") {
      payload.items.forEach((i) => productIds.add(i.productId));
      presentationIds.add(payload.presentationId);
    }
  }

  const [products, boxes, presentations, extras, photos] = await Promise.all([
    db.product.findMany({
      where: { id: { in: [...productIds] } },
      include: { variants: true, category: { select: { id: true, name: true } } },
    }),
    db.boxType.findMany({
      where: { id: { in: [...boxIds] } },
      include: { components: { include: { options: true } } },
    }),
    db.giftPresentation.findMany({ where: { id: { in: [...presentationIds] } } }),
    getGiftExtras(),
    photoIds.size ? db.giftPhoto.findMany({ where: { id: { in: [...photoIds] } } }) : Promise.resolve([]),
  ]);

  // Dedicatoria y foto (regalo personalizado y cajas personalizables): cada
  // extra suma su precio (lo pone la admin) y tiene que estar disponible.
  type Personal = { price: number; selections: SelectionLabel[]; dedication?: string; photoId?: string };
  const personalize = (payload: { dedication?: unknown; photoId?: unknown }): Personal | { error: string } => {
    const out: Personal = { price: 0, selections: [] };
    const dedication = cleanDedication(payload.dedication);
    if (dedication) {
      const extra = extras.find((e) => e.key === "dedicatoria")!;
      if (!extra.enabled) return { error: "La dedicatoria ya no está disponible. Quítala para seguir." };
      out.price += extra.price;
      out.dedication = dedication;
      out.selections.push({ label: "Dedicatoria", value: dedication });
    }
    if (typeof payload.photoId === "string" && payload.photoId) {
      const extra = extras.find((e) => e.key === "foto")!;
      if (!extra.enabled) return { error: "La foto impresa ya no está disponible. Quítala para seguir." };
      const photo = photos.find((p) => p.id === payload.photoId);
      if (!photo || photo.orderId || (userId && photo.userId !== userId)) {
        return { error: "No encontramos la foto de tu regalo. Vuelve a subirla." };
      }
      out.price += extra.price;
      out.photoId = photo.id;
      out.selections.push({ label: "Foto", value: "Foto para imprimir" });
    }
    return out;
  };

  // Stock: los productos se descuentan sumando todas las líneas (sueltos y
  // dentro de regalos personalizados); las cajas, por su propio stock.
  const productDemand = new Map<string, number>();
  const boxDemand = new Map<string, number>();
  const addDemand = (map: Map<string, number>, id: string, qty: number) =>
    map.set(id, (map.get(id) ?? 0) + qty);

  const resolveProduct = (productId: string, variantId: string | null) => {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.isActive) return { error: "Uno de los productos ya no está disponible." };
    let variantName: string | null = null;
    if (product.variants.length > 0) {
      const variant = product.variants.find((v) => v.id === variantId);
      if (!variant) return { error: `Elige una opción de «${product.name}».` };
      variantName = variant.name;
    } else if (variantId) {
      return { error: `«${product.name}» no tiene opciones para elegir.` };
    }
    return { product, variantName };
  };

  const priced: PricedLine[] = [];

  for (const { payload, quantity } of lines) {
    if (payload.kind === "product") {
      const r = resolveProduct(payload.productId, payload.variantId);
      if ("error" in r) return fail(r.error!);
      addDemand(productDemand, r.product.id, quantity);
      priced.push({
        kind: "PRODUCT",
        productId: r.product.id,
        boxTypeId: null,
        name: r.product.name,
        imageUrl: r.product.imageUrl,
        unitPrice: Number(r.product.price),
        quantity,
        selections: r.variantName ? [{ label: "Opción", value: r.variantName }] : [],
        backorder: false,
      });
    }

    if (payload.kind === "box") {
      const box = boxes.find((b) => b.id === payload.boxTypeId);
      if (!box || !box.isActive) return fail("Una de las cajas ya no está disponible.");
      if (box.price === null) return fail(`«${box.name}» todavía no tiene precio.`);

      const selections: SelectionLabel[] = [];
      for (const component of [...box.components].sort((a, b) => a.order - b.order)) {
        const chosen = payload.choices.filter((c) => c.componentId === component.id);
        if (component.options.length === 0) {
          if (chosen.length > 0) return fail(`«${component.name}» no tiene opciones en ${box.name}.`);
          continue;
        }
        if (chosen.length !== 1) return fail(`Elige una opción de «${component.name}» en ${box.name}.`);
        const option = component.options.find((o) => o.id === chosen[0].optionId);
        if (!option) return fail(`Una opción de «${component.name}» ya no está disponible.`);
        selections.push({ label: component.name, value: option.name });
      }
      const knownComponents = new Set(box.components.map((c) => c.id));
      if (payload.choices.some((c) => !knownComponents.has(c.componentId))) {
        return fail(`El contenido de ${box.name} ha cambiado. Vuelve a configurarla.`);
      }

      let extraPrice = 0;
      let personal: { dedication?: string; photoId?: string } = {};
      if (payload.dedication || payload.photoId) {
        if (!box.personalizationEnabled) return fail(`«${box.name}» no se puede personalizar.`);
        const p = personalize(payload);
        if ("error" in p) return fail(p.error);
        extraPrice = p.price;
        selections.push(...p.selections);
        personal = { dedication: p.dedication, photoId: p.photoId };
      }

      addDemand(boxDemand, box.id, quantity);
      priced.push({
        kind: "BOX",
        productId: null,
        boxTypeId: box.id,
        name: box.name,
        imageUrl: box.imageUrl,
        unitPrice: Number(box.price) + extraPrice,
        quantity,
        selections,
        backorder: false, // se decide abajo, con la demanda total
        ...personal,
      });
    }

    if (payload.kind === "custom") {
      const presentation = presentations.find((p) => p.id === payload.presentationId);
      if (!presentation || !presentation.isActive) {
        return fail("La presentación de regalo elegida ya no está disponible.");
      }
      let unitPrice = Number(presentation.price);
      const selections: SelectionLabel[] = [];
      const categoriesUsed = new Set<string>();
      let firstImage: string | null = null;
      for (const item of payload.items) {
        const r = resolveProduct(item.productId, item.variantId);
        if ("error" in r) return fail(r.error!);
        // Como mucho una pieza de cada categoría.
        if (categoriesUsed.has(r.product.category.id)) {
          return fail(`Tu regalo solo puede llevar una pieza de ${r.product.category.name}.`);
        }
        categoriesUsed.add(r.product.category.id);
        addDemand(productDemand, r.product.id, quantity);
        unitPrice += Number(r.product.price);
        firstImage ??= r.product.imageUrl;
        selections.push({
          label: r.product.category.name,
          value: r.variantName ? `${r.product.name} (${r.variantName})` : r.product.name,
        });
      }
      selections.push({ label: "Packaging", value: presentation.name });
      const p = personalize(payload);
      if ("error" in p) return fail(p.error);
      unitPrice += p.price;
      selections.push(...p.selections);
      priced.push({
        kind: "CUSTOM_GIFT",
        productId: null,
        boxTypeId: null,
        name: "Tu regalo personalizado",
        imageUrl: firstImage ?? presentation.imageUrl,
        unitPrice,
        quantity,
        selections,
        backorder: false,
        itemProductIds: payload.items.map((i) => i.productId),
        dedication: p.dedication,
        photoId: p.photoId,
      });
    }
  }

  for (const [productId, demand] of productDemand) {
    const product = products.find((p) => p.id === productId)!;
    if (product.stock < demand) {
      return fail(
        product.stock === 0
          ? `«${product.name}» está agotado.`
          : `Solo quedan ${product.stock} de «${product.name}».`,
      );
    }
  }

  for (const [boxId, demand] of boxDemand) {
    const box = boxes.find((b) => b.id === boxId)!;
    if (box.stock < demand) {
      if (!box.allowBackorder) {
        return fail(box.stock === 0 ? `«${box.name}» está agotada.` : `Solo quedan ${box.stock} de «${box.name}».`);
      }
      priced.filter((l) => l.boxTypeId === boxId).forEach((l) => (l.backorder = true));
    }
  }

  const subtotal = priced.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  return { ok: true, lines: priced, subtotal };
}

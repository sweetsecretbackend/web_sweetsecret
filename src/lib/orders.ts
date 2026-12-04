import "server-only";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { sendNewOrderNotice, sendOrderConfirmation } from "@/lib/email";
import type { SelectionLabel } from "@/lib/types";
import type { Prisma } from "@/generated/prisma/client";

// Convertir un pago de Stripe en pedido. Lo llaman el webhook
// (checkout.session.completed) y la página de vuelta (/cesta/confirmado), lo
// que llegue antes: el pedido sale aunque el webhook tarde o no llegue (en
// local, sin `stripe listen`). Nunca se duplica: `stripeCheckoutSessionId` es
// único y, si los dos llegan a la vez, el segundo encuentra el del primero.
//
// Al crearlo se descuenta el stock (en la misma transacción). Quien lo crea
// manda después el email de confirmación con sendOrderEmails (si falla, el
// pedido sigue: se reenvía desde el admin).

const KINDS = { product: "PRODUCT", box: "BOX", custom: "CUSTOM_GIFT" } as const;

/** Productos de un regalo personalizado, repartidos en varias claves de
 *  metadata (Stripe admite 500 caracteres por valor). */
export function packIds(ids: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  let chunk: string[] = [];
  let n = 0;
  for (const id of ids) {
    if ([...chunk, id].join(",").length > 500) {
      out[`items_${n++}`] = chunk.join(",");
      chunk = [];
    }
    chunk.push(id);
  }
  if (chunk.length) out[`items_${n}`] = chunk.join(",");
  return out;
}

function unpackIds(meta: Record<string, string>): string[] {
  return Object.keys(meta)
    .filter((k) => /^items_\d+$/.test(k))
    .sort((a, b) => Number(a.slice(6)) - Number(b.slice(6)))
    .flatMap((k) => meta[k].split(",").filter(Boolean));
}

const isUniqueViolation = (err: unknown) => (err as { code?: string } | null)?.code === "P2002";

export async function fulfillCheckout(sessionId: string): Promise<{ orderId: string; created: boolean } | null> {
  const existing = await db.order.findUnique({ where: { stripeCheckoutSessionId: sessionId }, select: { id: true } });
  if (existing) return { orderId: existing.id, created: false };

  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["payment_intent.payment_method"] });
  if (session.payment_status !== "paid") return null;

  const meta = session.metadata ?? {};
  const userId = meta.user_id;
  if (!userId) throw new Error(`Sesión ${sessionId} sin user_id`);
  // Pago de una cuenta que ya no existe (borrada a mano entre el pago y el
  // aviso de Stripe): no hay a quién darle el pedido. Se avisa en el log y no
  // se lanza error, para que el webhook conteste 200 y Stripe deje de
  // reintentar (cada intento fallido gastaría un número de pedido).
  const owner = await db.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!owner) {
    const amount = ((session.amount_total ?? 0) / 100).toFixed(2);
    console.error(`[pedido] PAGO SIN CUENTA: la sesión ${sessionId} (${amount} €, ${session.customer_details?.email ?? "sin email"}) está cobrada pero su cuenta ya no existe. No se crea pedido: revisa el pago en Stripe y devuélvelo si hace falta.`);
    return null;
  }

  const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, { expand: ["data.price.product"], limit: 100 });

  const productDemand = new Map<string, number>();
  const boxDemand = new Map<string, number>();
  // Fotos de regalo de este pedido (se enlazan a él para que la admin las descargue).
  const photoIds: string[] = [];
  const add = (map: Map<string, number>, id: string, qty: number) => map.set(id, (map.get(id) ?? 0) + qty);

  const items = lineItems.data.flatMap((item) => {
    const product = item.price?.product;
    const sp = typeof product === "object" && product && !product.deleted ? (product as Stripe.Product) : null;
    const m = sp?.metadata ?? {};
    const kind = KINDS[m.kind as keyof typeof KINDS];
    if (!kind || !item.quantity) return [];
    const quantity = item.quantity;

    if (kind === "PRODUCT" && m.product_id) add(productDemand, m.product_id, quantity);
    if (kind === "BOX" && m.box_type_id) add(boxDemand, m.box_type_id, quantity);
    if (kind === "CUSTOM_GIFT") unpackIds(m).forEach((id) => add(productDemand, id, quantity));

    let selections: SelectionLabel[] = [];
    try {
      selections = JSON.parse(m.selections ?? "[]");
    } catch {}
    if (m.dedication) selections.push({ label: "Dedicatoria", value: m.dedication });
    if (m.photo_id) {
      selections.push({ label: "Foto", value: "Foto para imprimir" });
      photoIds.push(m.photo_id);
    }

    return [
      {
        kind,
        productId: m.product_id || null,
        boxTypeId: m.box_type_id || null,
        name: sp?.name ?? "Artículo",
        imageUrl: sp?.images?.[0] ?? null,
        selections,
        backorder: m.backorder === "1",
        quantity,
        unitPrice: (item.price?.unit_amount ?? 0) / 100,
      },
    ];
  });

  const pi = session.payment_intent;
  const card = typeof pi === "object" && pi && typeof pi.payment_method === "object" ? pi.payment_method?.card : null;

  let order;
  try {
    order = await db.$transaction(async (tx) => {
      // Si el producto o la caja ya no existen, su stock no se toca.
      const productIds = (await tx.product.findMany({ where: { id: { in: [...productDemand.keys()] } }, select: { id: true } })).map((p) => p.id);
      const boxIds = (await tx.boxType.findMany({ where: { id: { in: [...boxDemand.keys()] } }, select: { id: true } })).map((b) => b.id);

      const created = await tx.order.create({
        data: {
          userId,
          status: "paid",
          email: session.customer_details?.email ?? session.customer_email ?? null,
          total: (session.amount_total ?? 0) / 100,
          stripeCheckoutSessionId: session.id,
          shippingFullName: meta.shipping_full_name || null,
          shippingPhone: meta.shipping_phone || null,
          shippingAddress: meta.shipping_address || null,
          shippingPostalCode: meta.shipping_postal_code || null,
          shippingCity: meta.shipping_city || null,
          shippingProvince: meta.shipping_province || null,
          shippingCountry: meta.shipping_country || null,
          shippingCost: meta.shipping_cost ? Number(meta.shipping_cost) : null,
          notes: meta.notes || null,
          paymentCardBrand: card?.brand ?? null,
          paymentCardLast4: card?.last4 ?? null,
          items: {
            create: items.map((i) => ({
              ...i,
              selections: i.selections as unknown as Prisma.InputJsonArray,
              productId: i.productId && productIds.includes(i.productId) ? i.productId : null,
              boxTypeId: i.boxTypeId && boxIds.includes(i.boxTypeId) ? i.boxTypeId : null,
            })),
          },
        },
      });

      if (photoIds.length) {
        await tx.giftPhoto.updateMany({ where: { id: { in: photoIds }, orderId: null }, data: { orderId: created.id } });
      }

      // Stock: nunca por debajo de 0 (una caja por encargo se vende sin stock;
      // un producto que se agotó mientras se pagaba queda en 0 y el pedido
      // sigue: lo resuelve la tienda).
      for (const [id, qty] of productDemand) {
        if (productIds.includes(id)) await tx.$executeRaw`UPDATE products SET stock = GREATEST(stock - ${qty}, 0) WHERE id = ${id}`;
      }
      for (const [id, qty] of boxDemand) {
        if (boxIds.includes(id)) await tx.$executeRaw`UPDATE box_types SET stock = GREATEST(stock - ${qty}, 0) WHERE id = ${id}`;
      }
      return created;
    });
  } catch (err) {
    if (isUniqueViolation(err)) {
      const other = await db.order.findUnique({ where: { stripeCheckoutSessionId: sessionId }, select: { id: true } });
      if (other) return { orderId: other.id, created: false };
    }
    throw err;
  }

  await db.checkoutAttempt
    .updateMany({ where: { id: session.id }, data: { status: "complete", orderId: order.id } })
    .catch((err) => console.error("[pedidos] No se pudo apuntar el intento de pago:", err));
  console.log(`[pedidos] Pedido ${order.number} creado (sesión ${session.id}, ${items.length} líneas, ${order.total} €)`);
  // Los emails los manda quien lo ha creado (sendOrderEmails), sin hacer
  // esperar a la página de vuelta.
  return { orderId: order.id, created: true };
}

/** Email de confirmación al cliente (y aviso a la tienda, si está configurado).
 *  No lanza: si falla, el pedido queda sin `confirmationSentAt` y el admin
 *  puede reenviarlo. */
export async function sendOrderEmails(orderId: string, { notifyShop = true } = {}) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true, user: { select: { email: true, name: true } } } });
  if (!order) return false;
  let sent = false;
  try {
    await sendOrderConfirmation(order);
    await db.order.update({ where: { id: orderId }, data: { confirmationSentAt: new Date() } });
    sent = true;
  } catch (err) {
    console.error(`[pedidos] No se pudo mandar la confirmación del pedido ${order.number}:`, err);
  }
  if (notifyShop) await sendNewOrderNotice(order).catch((err) => console.error("[pedidos] Aviso a la tienda:", err));
  return sent;
}

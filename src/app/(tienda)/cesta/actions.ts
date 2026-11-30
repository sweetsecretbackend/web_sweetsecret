"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { getShippingCost } from "@/lib/shipping";
import { priceCartLines, type CheckoutLine } from "@/lib/pricing";
import { packIds } from "@/lib/orders";
import { SPAIN_PROVINCES } from "@/lib/spain-provinces";
import type { ShippingAddress } from "@/lib/types";

// La cesta (/cesta): revisar precios y stock mientras se mira, y pagar.
// Precio, stock y opciones se recalculan SIEMPRE contra la base de datos;
// lo que manda el navegador solo dice qué quiere, nunca cuánto cuesta.

function parseLines(raw: unknown): CheckoutLine[] | null {
  try {
    const lines = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(lines) && lines.length > 0 ? lines : null;
  } catch {
    return null;
  }
}

export type CartReview =
  | { ok: true; lines: { unitPrice: number; backorder: boolean }[] }
  | { ok: false; message: string };

/** Precios y disponibilidad actuales de cada línea (en el mismo orden). */
export async function reviewCart(lines: CheckoutLine[]): Promise<CartReview> {
  const parsed = parseLines(lines);
  if (!parsed) return { ok: false, message: "La cesta está vacía." };
  const priced = await priceCartLines(parsed);
  if (!priced.ok) return priced;
  return { ok: true, lines: priced.lines.map((l) => ({ unitPrice: l.unitPrice, backorder: l.backorder })) };
}

export type CheckoutState = {
  error?: string;
  values?: Partial<ShippingAddress> & { notes?: string };
} | null;

const field = (formData: FormData, key: string, max = 120) => String(formData.get(key) ?? "").trim().slice(0, max);

function readAddress(formData: FormData): ShippingAddress {
  return {
    fullName: field(formData, "fullName"),
    phone: field(formData, "phone", 30),
    address: field(formData, "address", 200),
    postalCode: field(formData, "postalCode", 5),
    city: field(formData, "city"),
    province: field(formData, "province"),
    country: "España",
  };
}

function validateAddress(a: ShippingAddress): string | null {
  if (!a.fullName || !a.phone || !a.address || !a.postalCode || !a.city || !a.province) {
    return "Rellena todos los datos de envío.";
  }
  if (!/^\d{5}$/.test(a.postalCode)) return "El código postal tiene que tener 5 cifras.";
  if (!/^[+\d][\d\s-]{6,}$/.test(a.phone)) return "Ese teléfono no parece válido.";
  if (!(SPAIN_PROVINCES as readonly string[]).includes(a.province)) return "Elige la provincia.";
  return null;
}

export async function createCheckoutSession(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const address = readAddress(formData);
  const notes = field(formData, "notes", 500);
  const values = { ...address, notes };

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Tu sesión ha caducado. Vuelve a entrar para pagar.", values };

  const lines = parseLines(formData.get("lines"));
  if (!lines) return { error: "Tu cesta está vacía.", values };

  const addressError = validateAddress(address);
  if (addressError) return { error: addressError, values };

  const priced = await priceCartLines(lines);
  if (!priced.ok) return { error: priced.message, values };

  // Dirección para la próxima vez (no es imprescindible para pagar).
  if (formData.get("saveAddress") === "on") {
    await db.shippingAddress
      .upsert({ where: { userId: session.user.id }, create: { userId: session.user.id, ...address }, update: address })
      .catch((err) => console.error("[cesta] No se pudo guardar la dirección:", err));
  }

  const shipping = getShippingCost(priced.subtotal);
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? (process.env.NODE_ENV === "development" ? "http" : "https")}://${h.get("host")}`;

  let url: string | null = null;
  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "es",
      payment_method_types: ["card"],
      // 30 min (el mínimo de Stripe): los precios y el stock se revisaron ahora.
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      client_reference_id: session.user.id,
      customer_email: session.user.email,
      line_items: priced.lines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "eur",
          unit_amount: Math.round(line.unitPrice * 100),
          product_data: {
            name: line.name,
            description: [...line.selections.map((s) => s.value), line.backorder ? "Por encargo" : ""].filter(Boolean).join(" · ") || undefined,
            // Stripe exige URLs absolutas (las de R2).
            images: line.imageUrl?.startsWith("http") ? [line.imageUrl] : undefined,
            metadata: {
              kind: line.kind === "PRODUCT" ? "product" : line.kind === "BOX" ? "box" : "custom",
              product_id: line.productId ?? "",
              box_type_id: line.boxTypeId ?? "",
              backorder: line.backorder ? "1" : "0",
              selections: fitMetadata(line.selections),
              ...packIds(line.itemProductIds ?? []),
            },
          },
        },
      })),
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: Math.round(shipping * 100), currency: "eur" },
            display_name: shipping === 0 ? "Envío gratis" : "Envío a domicilio",
          },
        },
      ],
      metadata: {
        user_id: session.user.id,
        shipping_full_name: address.fullName,
        shipping_phone: address.phone,
        shipping_address: address.address,
        shipping_postal_code: address.postalCode,
        shipping_city: address.city,
        shipping_province: address.province,
        shipping_country: address.country,
        shipping_cost: shipping.toFixed(2),
        notes,
      },
      success_url: `${origin}/cesta/confirmado?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cesta?cancelado=1`,
    });
    url = checkout.url;
  } catch (err) {
    console.error("[cesta] Stripe:", err);
  }
  if (!url) return { error: "No se ha podido abrir el pago. Inténtalo de nuevo en un momento.", values };

  redirect(url);
}

// Los valores de metadata de Stripe admiten como máximo 500 caracteres. Si la
// lista de elecciones no cabe, se recortan (el detalle completo sigue en la
// descripción del producto en Stripe).
function fitMetadata(selections: { label: string; value: string }[]): string {
  let list = selections;
  let json = JSON.stringify(list);
  while (json.length > 500 && list.length > 0) {
    list = list.slice(0, -1);
    json = JSON.stringify([...list, { label: "…", value: "lista recortada" }]);
  }
  return json;
}

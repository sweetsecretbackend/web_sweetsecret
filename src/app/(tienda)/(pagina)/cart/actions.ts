"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { getShippingCost } from "@/lib/shipping";
import { priceCartLines, type CheckoutLine } from "@/lib/pricing";
import type { ShippingAddress } from "@/lib/types";

function readAddress(formData: FormData): ShippingAddress {
  return {
    fullName: (formData.get("fullName") as string)?.trim() ?? "",
    phone: (formData.get("phone") as string)?.trim() ?? "",
    address: (formData.get("address") as string)?.trim() ?? "",
    postalCode: (formData.get("postalCode") as string)?.trim() ?? "",
    city: (formData.get("city") as string)?.trim() ?? "",
    province: (formData.get("province") as string)?.trim() ?? "",
    country: (formData.get("country") as string)?.trim() || "España",
  };
}

function validateAddress(address: ShippingAddress): string | null {
  if (
    !address.fullName ||
    !address.phone ||
    !address.address ||
    !address.postalCode ||
    !address.city ||
    !address.province
  ) {
    return "Completa todos los campos obligatorios de la dirección de envío.";
  }
  return null;
}

export async function saveShippingAddress(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Debes iniciar sesión.");

  const address = readAddress(formData);
  const error = validateAddress(address);
  if (error) throw new Error(error);

  await db.shippingAddress.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      fullName: address.fullName,
      phone: address.phone,
      address: address.address,
      postalCode: address.postalCode,
      city: address.city,
      province: address.province,
      country: address.country,
    },
    update: {
      fullName: address.fullName,
      phone: address.phone,
      address: address.address,
      postalCode: address.postalCode,
      city: address.city,
      province: address.province,
      country: address.country,
    },
  });
}

export async function createCheckoutSession(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return { ok: false, message: "Debes iniciar sesión para confirmar el pedido." };
  }

  let lines: CheckoutLine[];
  try {
    lines = JSON.parse(formData.get("lines") as string);
  } catch {
    return { ok: false, message: "No se pudo leer la cesta." };
  }
  if (!Array.isArray(lines) || lines.length === 0) {
    return { ok: false, message: "La cesta está vacía." };
  }

  const address = readAddress(formData);
  const addressError = validateAddress(address);
  if (addressError) {
    return { ok: false, message: addressError };
  }

  const notes = ((formData.get("notes") as string) ?? "").trim().slice(0, 500);
  const saveAddress = formData.get("saveAddress") === "on";

  if (saveAddress) {
    await saveShippingAddress(formData).catch(() => {
      // No es fatal: el pedido puede seguir aunque no se guarde la dirección.
    });
  }

  // Precios, stock y opciones se recalculan siempre contra la base de datos;
  // lo que manda el cliente solo dice qué quiere, nunca cuánto cuesta.
  const priced = await priceCartLines(lines);
  if (!priced.ok) {
    return { ok: false, message: priced.message };
  }

  const lineItems = priced.lines.map((line) => ({
    quantity: line.quantity,
    price_data: {
      currency: "eur",
      unit_amount: Math.round(line.unitPrice * 100),
      product_data: {
        name: line.name,
        description: line.selections.map((s) => `${s.label}: ${s.value}`).join(" · ") || undefined,
        // Stripe exige URLs absolutas: las rutas locales ("/foo.jpg") las rechaza.
        images: line.imageUrl?.startsWith("http") ? [line.imageUrl] : undefined,
        metadata: {
          kind: line.kind,
          product_id: line.productId ?? "",
          box_type_id: line.boxTypeId ?? "",
          backorder: line.backorder ? "1" : "0",
          selections: fitMetadata(line.selections),
        },
      },
    },
  }));

  const shipping = getShippingCost(priced.subtotal);

  const headersList = await headers();
  const protocol =
    headersList.get("x-forwarded-proto") ??
    (process.env.NODE_ENV === "development" ? "http" : "https");
  const origin = `${protocol}://${headersList.get("host")}`;

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: lineItems,
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: Math.round(shipping * 100), currency: "eur" },
          display_name: shipping === 0 ? "Envío gratis" : "Envío a domicilio",
        },
      },
    ],
    customer_email: session.user.email,
    metadata: {
      user_id: session.user.id,
      shipping_method: "home",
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
    success_url: `${origin}/cart/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
  });

  if (!checkoutSession.url) {
    return { ok: false, message: "No se pudo iniciar el pago con Stripe." };
  }

  redirect(checkoutSession.url);
}

// Los valores de metadata de Stripe admiten como máximo 500 caracteres.
// Si la lista de elecciones no cabe, se recortan los valores más largos
// (el detalle completo sigue en la descripción del producto en Stripe).
function fitMetadata(selections: { label: string; value: string }[]): string {
  let list = selections;
  let json = JSON.stringify(list);
  while (json.length > 500 && list.length > 0) {
    list = list.slice(0, -1);
    json = JSON.stringify([...list, { label: "…", value: "lista recortada" }]);
  }
  return json;
}

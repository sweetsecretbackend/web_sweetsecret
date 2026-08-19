"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { getShippingCost } from "@/lib/shipping";
import type { ShippingAddress } from "@/lib/types";

interface CartLineSelection {
  slotId: string;
  ingredientId: string;
}

interface CartLine {
  boxTypeId: string;
  quantity: number;
  selections: CartLineSelection[];
}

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

  const lines: CartLine[] = JSON.parse(formData.get("lines") as string);
  if (!lines || lines.length === 0) {
    return { ok: false, message: "El carrito está vacío." };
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
      // Non-fatal: the order can still proceed even if saving for later fails.
    });
  }

  // Prices are always recomputed from the DB rather than trusted from the
  // client: we re-fetch each box type and its slots/options, then validate
  // that every submitted selection is actually a legal option for its slot
  // (and that required slots were filled), before pricing anything.
  const boxTypeIds = [...new Set(lines.map((l) => l.boxTypeId))];

  let boxTypes;
  let slots;
  try {
    [boxTypes, slots] = await Promise.all([
      db.boxType.findMany({ where: { id: { in: boxTypeIds } } }),
      db.boxSlot.findMany({
        where: { boxTypeId: { in: boxTypeIds } },
        include: { options: { include: { ingredient: true } } },
      }),
    ]);
  } catch {
    return { ok: false, message: "No se pudieron validar las cajas del carrito." };
  }

  const lineItems = [];
  let subtotal = 0;

  for (const line of lines) {
    const boxType = boxTypes.find((b) => b.id === line.boxTypeId);
    if (!boxType || !boxType.isActive) {
      return {
        ok: false,
        message: "Una de las cajas de tu carrito ya no está disponible.",
      };
    }

    const boxSlots = slots.filter((s) => s.boxTypeId === boxType.id);
    let price = Number(boxType.basePrice);
    const selectionSnapshots: { slotName: string; ingredientName: string }[] = [];

    for (const slot of boxSlots) {
      const chosen = line.selections.filter((sel) => sel.slotId === slot.id);

      if (slot.selectionType === "SINGLE_REQUIRED" && chosen.length !== 1) {
        return {
          ok: false,
          message: `Falta elegir una opción de "${slot.name}" en ${boxType.name}.`,
        };
      }
      if (slot.selectionType === "SINGLE_OPTIONAL" && chosen.length > 1) {
        return {
          ok: false,
          message: `Solo puedes elegir una opción de "${slot.name}" en ${boxType.name}.`,
        };
      }

      for (const sel of chosen) {
        const option = slot.options.find((o) => o.ingredientId === sel.ingredientId);
        if (!option || !option.ingredient.isActive) {
          return {
            ok: false,
            message: `Una de las opciones elegidas para "${slot.name}" ya no está disponible.`,
          };
        }
        price += Number(option.ingredient.extraPrice);
        selectionSnapshots.push({
          slotName: slot.name,
          ingredientName: option.ingredient.name,
        });
      }
    }

    subtotal += price * line.quantity;
    lineItems.push({
      quantity: line.quantity,
      price_data: {
        currency: "eur",
        unit_amount: Math.round(price * 100),
        product_data: {
          name: boxType.name,
          description:
            selectionSnapshots.map((s) => s.ingredientName).join(", ") || undefined,
          // Stripe requires absolute URLs here — local paths like
          // "/foo.jpg" (fine for next/image) are rejected outright.
          images: boxType.imageUrl?.startsWith("http") ? [boxType.imageUrl] : undefined,
          metadata: {
            box_type_id: boxType.id,
            selections: JSON.stringify(selectionSnapshots),
          },
        },
      },
    });
  }

  const shipping = getShippingCost(subtotal);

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

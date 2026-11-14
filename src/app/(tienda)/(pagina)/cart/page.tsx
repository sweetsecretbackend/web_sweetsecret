import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CheckoutForm } from "./CheckoutForm";
import type { ShippingAddress } from "@/lib/types";

// Esqueleto sin diseño (Fase 0). El checkout real se rediseña en la Fase 7.
export default async function CartPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  let savedAddress: ShippingAddress | null = null;

  if (session) {
    const data = await db.shippingAddress.findUnique({
      where: { userId: session.user.id },
    });

    if (data) {
      savedAddress = {
        fullName: data.fullName,
        phone: data.phone,
        address: data.address,
        postalCode: data.postalCode,
        city: data.city,
        province: data.province,
        country: data.country,
      };
    }
  }

  return <CheckoutForm isLoggedIn={!!session} savedAddress={savedAddress} />;
}

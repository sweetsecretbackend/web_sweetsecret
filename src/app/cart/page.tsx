import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CartCheckout } from "./CartCheckout";
import type { ShippingAddress } from "@/lib/types";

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

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <CartCheckout isLoggedIn={!!session} savedAddress={savedAddress} />
    </div>
  );
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Checkout } from "@/components/cesta/Checkout";

export const metadata: Metadata = { title: "Tu cesta · Sweet Secret" };

// La cesta y el pago. Comprar exige sesión; mirar la cesta, no.
export default async function CestaPage({ searchParams }: PageProps<"/cesta">) {
  const { cancelado } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });
  const saved = session ? await db.shippingAddress.findUnique({ where: { userId: session.user.id } }) : null;

  return (
    <Checkout
      user={session ? { email: session.user.email } : null}
      savedAddress={
        saved && {
          fullName: saved.fullName,
          phone: saved.phone,
          address: saved.address,
          postalCode: saved.postalCode,
          city: saved.city,
          province: saved.province,
          country: saved.country,
        }
      }
      cancelled={cancelado === "1"}
    />
  );
}

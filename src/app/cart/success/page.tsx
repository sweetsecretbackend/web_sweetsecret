import Link from "next/link";
import { stripe } from "@/lib/stripe";
import { ClearCartOnSuccess } from "./ClearCartOnSuccess";

// Esqueleto sin diseño (Fase 0). Rediseño en la Fase 7.
export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  const session = session_id
    ? await stripe.checkout.sessions.retrieve(session_id).catch(() => null)
    : null;

  const isPaid = session?.payment_status === "paid";

  return (
    <div className="pieza pieza-estano p-6">
      {isPaid ? (
        <>
          <ClearCartOnSuccess />
          <h1>¡Gracias por tu compra!</h1>
          <p className="pieza pieza-estano p-6">
            Tu pago de {((session.amount_total ?? 0) / 100).toFixed(2)} € se procesó
            correctamente. Te contactaremos para coordinar la entrega.
          </p>
        </>
      ) : (
        <>
          <h1>No pudimos confirmar tu pago</h1>
          <p>Si crees que es un error, vuelve a intentarlo desde tu carrito.</p>
        </>
      )}
      <Link href="/">Volver al inicio</Link>
    </div>
  );
}

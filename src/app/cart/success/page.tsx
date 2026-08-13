import Link from "next/link";
import { stripe } from "@/lib/stripe";
import { ClearCartOnSuccess } from "./ClearCartOnSuccess";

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
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      {isPaid ? (
        <>
          <ClearCartOnSuccess />
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#dcecdc] text-[#3f6b45]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-7 w-7">
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
            </svg>
          </div>
          <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
            ¡Gracias por tu compra!
          </h1>
          <p className="text-[#6b5f52]">
            Tu pago de{" "}
            <span className="font-semibold text-[#40382d]">
              {((session.amount_total ?? 0) / 100).toFixed(2)} €
            </span>{" "}
            se procesó correctamente. Te contactaremos para coordinar la
            entrega.
          </p>
        </>
      ) : (
        <>
          <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
            No pudimos confirmar tu pago
          </h1>
          <p className="text-[#6b5f52]">
            Si crees que es un error, vuelve a intentarlo desde tu carrito.
          </p>
        </>
      )}

      <Link
        href="/"
        className="mt-4 rounded-lg bg-[#d99188] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c97e74]"
      >
        Volver al catálogo
      </Link>
    </div>
  );
}

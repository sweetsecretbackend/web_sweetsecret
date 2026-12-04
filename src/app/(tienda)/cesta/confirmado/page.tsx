import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { after } from "next/server";
import { ArrowRight, Check } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { fulfillCheckout, sendOrderEmails } from "@/lib/orders";
import { markCartCleared } from "@/lib/checkout-attempts";
import { orderNumber } from "@/lib/order-status";
import { ClearCart } from "@/components/cesta/ClearCart";
import { OrderAddress, OrderLines, OrderTotals } from "@/components/pedidos/OrderSummary";

export const metadata: Metadata = { title: "Pedido confirmado · Sweet Secret" };

// Vuelta de Stripe tras pagar. Si el webhook aún no ha creado el pedido, se
// crea aquí (fulfillCheckout: nunca se duplica) y el email sale después de
// responder. Se enseña el número y el detalle (solo a quien lo ha pagado).
export default async function ConfirmadoPage({ searchParams }: PageProps<"/cesta/confirmado">) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" && session_id.startsWith("cs_") ? session_id : null;

  const checkout = sessionId ? await stripe.checkout.sessions.retrieve(sessionId).catch(() => null) : null;
  if (!checkout || checkout.payment_status !== "paid") return <NotPaid resumeUrl={checkout?.status === "open" ? checkout.url : null} />;

  const result = await fulfillCheckout(checkout.id).catch((err) => {
    console.error("[cesta] fulfillCheckout:", err);
    return null;
  });
  if (result?.created) after(() => sendOrderEmails(result.orderId));
  // Esta página vacía la cesta (ClearCart): ese pago ya no hay que avisarlo en /cesta.
  if (result) await markCartCleared(checkout.id, result.orderId);

  const session = await auth.api.getSession({ headers: await headers() });
  const order = result
    ? await db.order.findUnique({ where: { id: result.orderId }, include: { items: true, user: { select: { email: true } } } })
    : null;
  const mine = order && session?.user.id === order.userId;

  return (
    <div className="flex-1 bg-crema">
      <ClearCart />
      <div className="contenedor grid justify-items-center gap-10 pb-20 pt-8 md:pb-28 md:pt-14">
        <header className="grid max-w-[640px] justify-items-center gap-6 text-center">
          <span aria-hidden className="grid size-14 animate-[aviso_600ms_var(--ease-salida)] place-items-center rounded-full bg-tinta text-papel">
            <Check strokeWidth={1.5} className="size-6" />
          </span>
          {order && <p className="pastilla">Pedido {orderNumber(order.number)}</p>}
          <h1 className="titular text-[clamp(44px,6.4vw,104px)]">
            Gracias por
            <span className="cursiva block">tu pedido</span>
          </h1>
          <p className="text-[16px] leading-relaxed md:text-[18px]">
            {order ? (
              <>
                El pago se ha completado. Te hemos mandado la confirmación a{" "}
                <span className="font-medium">{mine ? (order.email ?? order.user.email) : "tu email"}</span> y te escribiremos en
                cuanto salga.
              </>
            ) : (
              "El pago se ha completado. En unos minutos te llegará la confirmación por email."
            )}
          </p>
        </header>

        {mine && order && (
          <section aria-label="Resumen del pedido" className="grid w-full max-w-[640px] gap-7 rounded-[var(--radius-tarjeta)] bg-white px-5 py-7 shadow-[0_30px_70px_-50px_rgb(60_40_10/0.35)] md:px-10 md:py-10">
            <OrderLines items={order.items} />
            <OrderTotals order={order} />
            <OrderAddress order={order} />
          </section>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          {mine && order && (
            <Link href={`/pedidos/${order.number}`} className="pildora pildora-tinta min-w-64">
              <span className="pildora-texto">Ver mis pedidos</span>
              <span className="circulo circulo-papel">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
          )}
          <Link href="/productos" className="pildora pildora-papel min-w-64 border border-tinta/80">
            <span className="pildora-texto">Seguir mirando</span>
            <span className="circulo circulo-tinta">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function NotPaid({ resumeUrl }: { resumeUrl: string | null }) {
  return (
    <div className="grid min-h-[70dvh] flex-1 place-items-center bg-crema px-4 py-20 text-center">
      <div className="grid max-w-[560px] justify-items-center gap-7">
        <h1 className="titular text-[clamp(40px,5.6vw,80px)]">
          No vemos
          <span className="cursiva block">el pago</span>
        </h1>
        <p className="text-[16px] leading-relaxed">
          {resumeUrl
            ? "Este pago aún no se ha completado. Puedes terminarlo ahora o volver a tu cesta, que sigue guardada."
            : "No hemos podido confirmar ningún pago con este enlace. Si se te ha cobrado, verás el pedido en «Mis pedidos» y te llegará la confirmación por email; si no, tu cesta sigue guardada."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {resumeUrl && (
            <a href={resumeUrl} className="pildora pildora-tinta min-w-64">
              <span className="pildora-texto">Terminar el pago</span>
              <span className="circulo circulo-papel">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </a>
          )}
          <Link href="/cesta" className={`pildora min-w-64 ${resumeUrl ? "pildora-papel border border-tinta/80" : "pildora-tinta"}`}>
            <span className="pildora-texto">Volver a la cesta</span>
            <span className={`circulo ${resumeUrl ? "circulo-tinta" : "circulo-papel"}`}>
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { ArrowLeft, Check } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { cardBrandName, orderNumber, statusFor } from "@/lib/order-status";
import { OrderAddress, OrderLines, OrderTotals } from "@/components/pedidos/OrderSummary";

export const metadata: Metadata = { title: "Tu pedido · Sweet Secret" };

const STEPS = ["paid", "preparing", "shipped", "delivered"] as const;
const INSTAGRAM = "https://www.instagram.com/sweetsecret.atelier";

// Un pedido del historial: cómo va (Recibido → En preparación → Enviado →
// Entregado), qué lleva, totales, envío y pago. Solo el de quien ha entrado:
// el de otra persona da 404 (no se desvela que existe).
export default async function PedidoPage({ params }: PageProps<"/pedidos/[numero]">) {
  const { numero } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/login?next=${encodeURIComponent(`/pedidos/${numero}`)}`);

  const number = Number(numero);
  if (!Number.isInteger(number) || number < 1) notFound();
  const order = await db.order.findFirst({ where: { number, userId: session.user.id }, include: { items: true } });
  if (!order) notFound();

  const status = statusFor(order.status);
  const cancelled = order.status === "cancelled";
  const reached = STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="flex-1 bg-crema">
      <div className="contenedor grid gap-10 pb-20 pt-6 md:gap-12 md:pb-28 md:pt-10">
        <Link
          href="/pedidos"
          className="flex w-fit items-center gap-2 text-[14px] text-tinta-suave underline decoration-tinta/25 underline-offset-4 transition-colors hover:text-tinta"
        >
          <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4" />
          Tus pedidos
        </Link>

        <header className="grid gap-5">
          <p className="pastilla justify-self-start">Pedido {orderNumber(order.number)}</p>
          <h1 className="titular text-[clamp(48px,6.4vw,112px)]">
            Tu <span className="cursiva">pedido</span>
          </h1>
          <p className="text-[16px] text-tinta-suave">
            Hecho el {order.createdAt.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" })}
          </p>
        </header>

        {/* Cómo va */}
        <section aria-label="Estado del pedido" className="grid gap-6 rounded-[var(--radius-tarjeta)] bg-white px-5 py-7 md:px-10 md:py-9">
          {cancelled ? (
            <p className="text-[16px] leading-relaxed">
              <span className="titular mr-2 text-[20px]">Cancelado.</span>
              {status.says}
            </p>
          ) : (
            <>
              <ol className="grid grid-cols-4">
                {STEPS.map((step, k) => {
                  const done = k <= reached;
                  const current = k === reached;
                  return (
                    <li key={step} aria-current={current ? "step" : undefined} className="relative grid justify-items-center gap-3 text-center">
                      {/* La línea que une cada paso con el anterior */}
                      {k > 0 && (
                        <span aria-hidden className={`absolute right-1/2 top-[13px] h-px w-full ${done ? "bg-tinta" : "bg-cordel/60"}`} />
                      )}
                      <span
                        aria-hidden
                        className={`relative grid size-7 place-items-center rounded-full ${
                          done ? "bg-tinta text-papel" : "border border-cordel bg-white"
                        } ${current ? "ring-4 ring-tinta/10" : ""}`}
                      >
                        {done && <Check strokeWidth={2} className="size-3.5" />}
                      </span>
                      <span className={`text-[12px] leading-tight md:text-[14px] ${done ? "font-medium" : "text-tinta-suave"}`}>
                        {statusFor(step).customer}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="border-t border-cordel/40 pt-5 text-center text-[15px] leading-relaxed md:text-[16px]">{status.says}</p>
            </>
          )}
        </section>

        <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-6">
          <section aria-label="Lo que has pedido" className="grid content-start gap-7 rounded-[var(--radius-tarjeta)] bg-white px-5 py-7 md:px-10 md:py-9">
            <OrderLines items={order.items} />
            <OrderTotals order={order} />
          </section>

          <section aria-label="Envío y pago" className="grid content-start gap-6 rounded-[var(--radius-tarjeta)] bg-white px-5 py-7 md:px-9 md:py-9">
            <OrderAddress order={order} />
            {order.notes && (
              <div className="grid gap-1 text-[14px] leading-relaxed">
                <p className="rotulo text-[11px] text-tinta-suave">Tus notas</p>
                <p>{order.notes}</p>
              </div>
            )}
            <div className="grid gap-1 text-[14px] leading-relaxed">
              <p className="rotulo text-[11px] text-tinta-suave">Pago</p>
              <p>
                {order.paymentCardLast4 ? `${cardBrandName(order.paymentCardBrand)} acabada en ${order.paymentCardLast4}` : "Con tarjeta"}
                {order.email && (
                  <>
                    <br />
                    <span className="text-tinta-suave">Confirmación enviada a {order.email}</span>
                  </>
                )}
              </p>
            </div>
            <p className="border-t border-cordel/40 pt-5 text-[14px] leading-relaxed text-tinta-suave">
              ¿Alguna duda? Escríbenos por{" "}
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="text-tinta underline underline-offset-4">
                Instagram
              </a>{" "}
              con tu número de pedido.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { ArrowRight, Gift } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatEuros } from "@/lib/format";
import { orderNumber, statusFor } from "@/lib/order-status";
import { reconcileAttempts } from "@/lib/checkout-attempts";

export const metadata: Metadata = { title: "Tus pedidos · Sweet Secret" };

// Aspecto de la pastilla del estado (en curso: con borde; enviado: oscura).
const STATUS_LOOK: Record<string, string> = {
  shipped: "border-tinta bg-tinta text-papel",
  delivered: "border-crema bg-crema",
  cancelled: "border-cordel text-tinta-suave",
};

// Historial de pedidos de quien ha entrado (solo los suyos), del más nuevo al
// más antiguo. Cada uno lleva a su ficha (/pedidos/7).
export default async function PedidosPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?next=/pedidos");
  // Un pago que se quedó sin pedido (no volvió a la web y el webhook no llegó) aparece aquí.
  await reconcileAttempts(session.user.id);

  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { select: { id: true, name: true, imageUrl: true, quantity: true } } },
  });

  return (
    <div className="flex-1 bg-crema">
      <div className="contenedor grid gap-10 pb-20 pt-6 md:gap-14 md:pb-28 md:pt-12">
        <header className="grid gap-5">
          <p className="pastilla justify-self-start">Tu cuenta</p>
          <h1 className="titular text-[clamp(48px,6.4vw,112px)]">
            Tus <span className="cursiva">pedidos</span>
          </h1>
          {orders.length > 0 && (
            <p className="max-w-[52ch] text-[16px] leading-relaxed text-tinta-suave">
              Todo lo que has pedido, del más reciente al más antiguo. Entra en uno para ver cómo va y qué lleva.
            </p>
          )}
        </header>

        {orders.length === 0 ? (
          <div className="grid justify-items-start gap-7 border-t border-tinta/15 pt-10">
            <p className="text-[18px] leading-relaxed md:text-[20px]">Aún no has hecho ningún pedido.</p>
            <Link href="/productos" className="pildora pildora-tinta min-w-64">
              <span className="pildora-texto">Ver productos</span>
              <span className="circulo circulo-papel">
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </span>
            </Link>
          </div>
        ) : (
          <ul className="grid gap-3 md:gap-4">
            {orders.map((order) => {
              const status = statusFor(order.status);
              const units = order.items.reduce((n, i) => n + i.quantity, 0);
              const [first, ...rest] = order.items;
              return (
                <li key={order.id}>
                  <Link
                    href={`/pedidos/${order.number}`}
                    className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 rounded-[var(--radius-tarjeta)] bg-white px-4 py-4 shadow-[0_20px_50px_-40px_rgb(60_40_10/0.4)] transition-[translate,box-shadow] duration-300 ease-[var(--ease-salida)] hover:-translate-y-0.5 hover:shadow-[0_26px_60px_-38px_rgb(60_40_10/0.5)] md:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] md:gap-x-8 md:px-7 md:py-6"
                  >
                    {/* Hasta tres fotos, montadas */}
                    <div className="flex">
                      {order.items.slice(0, 3).map((item, k) => (
                        <div
                          key={item.id}
                          className={`relative size-14 overflow-hidden bg-crema ring-2 ring-white md:size-16 ${k > 0 ? "-ml-5" : ""}`}
                          style={{ zIndex: 3 - k }}
                        >
                          {item.imageUrl ? (
                            <Image src={item.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                          ) : (
                            <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-6 text-cordel" />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="grid min-w-0 gap-1">
                      <p className="flex flex-wrap items-baseline gap-x-3 text-[15px] md:text-[17px]">
                        <span className="cifra font-medium">{orderNumber(order.number)}</span>
                        <span className="text-[13px] text-tinta-suave md:text-[14px]">
                          {order.createdAt.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" })}
                        </span>
                      </p>
                      <p className="line-clamp-2 text-[14px] text-tinta-suave md:line-clamp-1 md:text-[15px]">
                        {first?.name}
                        {rest.length > 0 && ` y ${rest.length} más`} · {units} {units === 1 ? "artículo" : "artículos"}
                      </p>
                    </div>
                    <div className="col-span-2 flex items-center justify-between gap-4 border-t border-cordel/40 pt-3 md:col-span-3 md:grid md:grid-cols-[auto_auto_auto] md:gap-8 md:border-0 md:pt-0">
                      <span className={`pastilla ${STATUS_LOOK[order.status] ?? ""}`}>
                        {status.customer}
                      </span>
                      <span className="cifra text-[16px] font-medium md:text-[18px]">{formatEuros(Number(order.total))}</span>
                      <span className="circulo circulo-tinta hidden md:grid">
                        <ArrowRight aria-hidden strokeWidth={1.5} className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

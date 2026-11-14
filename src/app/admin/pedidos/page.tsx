import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { db } from "@/lib/db";
import { formatEuros } from "@/lib/format";
import { Badge } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Pedidos" };

// Pedidos pagados (los crea el webhook de Stripe), del más nuevo al más
// antiguo, con el detalle desplegable.
export default async function AdminOrdersPage() {
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } }, items: true },
  });

  const selections = (s: unknown) =>
    Array.isArray(s) ? (s as { label: string; value: string }[]).map((x) => `${x.label}: ${x.value}`).join(" · ") : "";

  return (
    <div className="grid gap-6">
      <header className="pt-8">
        <h1 className="text-[26px] font-semibold">Pedidos</h1>
        <p className="text-[14px] text-tinta-suave">{orders.length === 0 ? "Todavía no hay pedidos." : `${orders.length} en total.`}</p>
      </header>

      <div className="grid gap-3">
        {orders.map((order) => (
          <details key={order.id} className="group overflow-hidden rounded-[16px] border border-cordel/40 bg-white">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 hover:bg-papel [&::-webkit-details-marker]:hidden">
              <span className="cifra text-[13px] text-tinta-suave">#{order.id.slice(0, 8)}</span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{order.shippingFullName || order.user.email}</span>
              <span className="text-[13px] text-tinta-suave">
                {order.createdAt.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}
              </span>
              {order.items.some((i) => i.backorder) && <Badge tone="neutral">Por encargo</Badge>}
              <span className="cifra text-[15px] font-medium">{formatEuros(Number(order.total))}</span>
              <ChevronDown aria-hidden className="size-4 text-tinta-suave transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid gap-5 border-t border-cordel/30 px-5 py-5 md:grid-cols-2">
              <div>
                <h2 className="mb-2 text-[12px] font-medium uppercase tracking-[0.06em] text-tinta-suave">Qué ha pedido</h2>
                <ul className="grid gap-2">
                  {order.items.map((item) => (
                    <li key={item.id} className="text-[14px]">
                      <span className="font-medium">
                        {item.quantity} × {item.name}
                      </span>{" "}
                      <span className="cifra text-tinta-suave">({formatEuros(Number(item.unitPrice))})</span>
                      {item.backorder && <span className="ml-2 text-[12px] font-medium">· por encargo</span>}
                      {selections(item.selections) && <span className="block text-[13px] text-tinta-suave">{selections(item.selections)}</span>}
                    </li>
                  ))}
                </ul>
                {order.notes && (
                  <p className="mt-4 rounded-[10px] bg-crema px-3 py-2 text-[14px]">
                    <span className="font-medium">Notas:</span> {order.notes}
                  </p>
                )}
              </div>
              <div className="grid content-start gap-4 text-[14px]">
                <div>
                  <h2 className="mb-1 text-[12px] font-medium uppercase tracking-[0.06em] text-tinta-suave">Envío</h2>
                  <p>
                    {order.shippingFullName}
                    <br />
                    {order.shippingAddress}
                    <br />
                    {order.shippingPostalCode} {order.shippingCity} ({order.shippingProvince}), {order.shippingCountry}
                    <br />
                    Tel. {order.shippingPhone} · {order.user.email}
                  </p>
                </div>
                <div>
                  <h2 className="mb-1 text-[12px] font-medium uppercase tracking-[0.06em] text-tinta-suave">Pago</h2>
                  <p>
                    {order.paymentCardBrand} ···· {order.paymentCardLast4} · Envío {order.shippingCost ? formatEuros(Number(order.shippingCost)) : "gratis"} · Estado:{" "}
                    {order.status}
                  </p>
                </div>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

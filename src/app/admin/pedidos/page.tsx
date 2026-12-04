import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Download, Gift, Search } from "lucide-react";
import { db } from "@/lib/db";
import { formatEuros } from "@/lib/format";
import { ORDER_STATUSES, isOrderStatus, orderNumber, statusLabel } from "@/lib/order-status";
import type { Prisma } from "@/generated/prisma/client";
import { Badge } from "@/components/admin/ui";
import { OrderControls } from "@/components/admin/OrderControls";

export const metadata: Metadata = { title: "Pedidos" };

const TONE = { paid: "dark", preparing: "soft", shipped: "neutral", delivered: "neutral", cancelled: "warn" } as const;

// Pedidos pagados (los crea el pago confirmado, ver src/lib/orders.ts), del
// más nuevo al más antiguo, con filtro por estado, buscador y el detalle
// desplegable con su estado. ?pedido=7 abre ese (el enlace del email de aviso).
export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/pedidos">) {
  const { estado, q, pedido } = await searchParams;
  const status = typeof estado === "string" && isOrderStatus(estado) ? estado : null;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const openNumber = typeof pedido === "string" ? Number(pedido) : null;

  const numberQuery = Number(query.replace(/^ss-?/i, ""));
  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(query
      ? {
          OR: [
            ...(Number.isInteger(numberQuery) && numberQuery > 0 ? [{ number: numberQuery }] : []),
            { shippingFullName: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
            { user: { email: { contains: query, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const [orders, counts, all] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { user: { select: { email: true } }, items: true },
    }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.count(),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  // Fotos de regalo para imprimir (almacén privado; se descargan desde aquí).
  const photos = await db.giftPhoto.findMany({ where: { orderId: { in: orders.map((o) => o.id) } }, orderBy: { createdAt: "asc" } });

  const tabHref = (s: string | null) => {
    const p = new URLSearchParams();
    if (s) p.set("estado", s);
    if (query) p.set("q", query);
    const qs = p.toString();
    return qs ? `/admin/pedidos?${qs}` : "/admin/pedidos";
  };

  const selections = (s: unknown) => (Array.isArray(s) ? (s as { label: string; value: string }[]) : []);

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-8">
        <div>
          <h1 className="text-[26px] font-semibold">Pedidos</h1>
          <p className="text-[14px] text-tinta-suave">
            {all === 0
              ? "Todavía no hay pedidos. Salen aquí en cuanto se pagan."
              : countOf("paid") > 0
                ? `${countOf("paid")} ${countOf("paid") === 1 ? "nuevo" : "nuevos"} por preparar · ${all} en total`
                : `${all} en total`}
          </p>
        </div>
        <form action="/admin/pedidos" className="relative w-full max-w-[320px]">
          {status && <input type="hidden" name="estado" value={status} />}
          <Search aria-hidden strokeWidth={1.75} className="pointer-events-none absolute inset-y-0 left-3.5 my-auto size-4 text-tinta-suave" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Nº de pedido, nombre o email"
            aria-label="Buscar pedidos"
            className="h-11 w-full rounded-full border border-cordel/70 bg-white pl-10 pr-4 text-[14px] focus:border-tinta focus-visible:outline-none"
          />
        </form>
      </header>

      <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-1.5">
        {[{ value: null, label: "Todos", n: all }, ...ORDER_STATUSES.map((s) => ({ value: s.value, label: s.label, n: countOf(s.value) }))].map((t) => {
          const active = t.value === status;
          return (
            <Link
              key={t.label}
              href={tabHref(t.value)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors ${
                active ? "bg-tinta text-papel" : "border border-cordel/70 bg-white hover:border-tinta"
              }`}
            >
              {t.label}
              <span className={`cifra text-[12px] ${active ? "text-papel/70" : "text-tinta-suave"}`}>{t.n}</span>
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 && all > 0 && <p className="text-[14px] text-tinta-suave">Ningún pedido con ese filtro.</p>}

      <div className="grid gap-3">
        {orders.map((order) => {
          const shipping = Number(order.shippingCost ?? 0);
          const email = order.email ?? order.user.email;
          return (
            <details
              key={order.id}
              open={order.number === openNumber}
              className="group overflow-hidden rounded-[16px] border border-cordel/40 bg-white open:border-cordel"
            >
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 hover:bg-papel [&::-webkit-details-marker]:hidden">
                <span className="cifra w-[72px] text-[13px] font-medium">{orderNumber(order.number)}</span>
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{order.shippingFullName || email}</span>
                <span className="text-[13px] text-tinta-suave">
                  {order.createdAt.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Madrid" })}
                </span>
                {order.items.some((i) => i.backorder) && <Badge tone="neutral">Por encargo</Badge>}
                <Badge tone={TONE[order.status as keyof typeof TONE] ?? "neutral"}>{statusLabel(order.status)}</Badge>
                <span className="cifra w-[84px] text-right text-[15px] font-medium">{formatEuros(Number(order.total))}</span>
                <ChevronDown aria-hidden className="size-4 text-tinta-suave transition-transform group-open:rotate-180" />
              </summary>

              <div className="grid gap-6 border-t border-cordel/30 px-5 py-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <div className="grid content-start gap-4">
                  <h2 className="text-[12px] font-medium uppercase tracking-[0.06em] text-tinta-suave">Qué ha pedido</h2>
                  <ul className="grid gap-3">
                    {order.items.map((item) => (
                      <li key={item.id} className="grid grid-cols-[52px_minmax(0,1fr)_auto] gap-3 text-[14px]">
                        <div className="relative size-[52px] overflow-hidden bg-crema">
                          {item.imageUrl ? (
                            <Image src={item.imageUrl} alt="" fill sizes="52px" className="object-cover" />
                          ) : (
                            <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-5 text-cordel" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium">
                            {item.quantity} × {item.name}
                            {item.backorder && <span className="ml-2 text-[12px] font-medium text-tinta-suave">· por encargo</span>}
                          </p>
                          {selections(item.selections).map((s, k) => (
                            <p key={k} className={`text-[13px] text-tinta-suave ${s.label === "Dedicatoria" ? "whitespace-pre-line" : ""}`}>
                              {s.label}: <span className="text-tinta">{s.label === "Dedicatoria" ? `«${s.value}»` : s.value}</span>
                            </p>
                          ))}
                        </div>
                        <p className="cifra text-right">
                          {formatEuros(Number(item.unitPrice) * item.quantity)}
                          {item.quantity > 1 && <span className="block text-[12px] text-tinta-suave">{formatEuros(Number(item.unitPrice))} c/u</span>}
                        </p>
                      </li>
                    ))}
                  </ul>
                  {photos.some((ph) => ph.orderId === order.id) && (
                    <div className="grid gap-2 rounded-[10px] bg-crema px-3.5 py-3 text-[14px]">
                      <p className="font-medium">Fotos para imprimir</p>
                      {photos
                        .filter((ph) => ph.orderId === order.id)
                        .map((ph, k) => (
                          <a
                            key={ph.id}
                            href={`/api/admin/regalo-foto/${ph.id}`}
                            className="flex items-center justify-between gap-3 rounded-[8px] bg-white px-3 py-2 hover:bg-papel"
                          >
                            <span className="flex items-center gap-2">
                              <Download aria-hidden className="size-4" />
                              Descargar foto {k + 1}
                            </span>
                            <span className="cifra text-[12px] text-tinta-suave">
                              {ph.width && ph.height ? `${ph.width}×${ph.height} px · ` : ""}
                              {ph.size >= 1024 * 1024 ? `${(ph.size / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(ph.size / 1024))} KB`}
                            </span>
                          </a>
                        ))}
                    </div>
                  )}
                  <dl className="grid gap-1 border-t border-cordel/30 pt-3 text-[14px]">
                    <div className="flex justify-between text-tinta-suave">
                      <dt>Envío</dt>
                      <dd className="cifra">{shipping === 0 ? "Gratis" : formatEuros(shipping)}</dd>
                    </div>
                    <div className="flex justify-between font-medium">
                      <dt>Total</dt>
                      <dd className="cifra">{formatEuros(Number(order.total))}</dd>
                    </div>
                  </dl>
                  {order.notes && (
                    <p className="rounded-[10px] bg-crema px-3.5 py-2.5 text-[14px] leading-relaxed">
                      <span className="font-medium">Notas:</span> {order.notes}
                    </p>
                  )}
                </div>

                <div className="grid content-start gap-5 text-[14px]">
                  <div>
                    <h2 className="mb-1 text-[12px] font-medium uppercase tracking-[0.06em] text-tinta-suave">Envío</h2>
                    <p className="leading-relaxed">
                      {order.shippingFullName}
                      <br />
                      {order.shippingAddress}
                      <br />
                      {order.shippingPostalCode} {order.shippingCity} ({order.shippingProvince})
                      <br />
                      Tel. <a href={`tel:${order.shippingPhone}`} className="underline underline-offset-2">{order.shippingPhone}</a> ·{" "}
                      <a href={`mailto:${email}`} className="underline underline-offset-2">{email}</a>
                    </p>
                  </div>
                  <div>
                    <h2 className="mb-1 text-[12px] font-medium uppercase tracking-[0.06em] text-tinta-suave">Pago</h2>
                    <p>
                      {order.paymentCardBrand ? `Tarjeta ${order.paymentCardBrand} ···· ${order.paymentCardLast4}` : "Tarjeta"} ·{" "}
                      {order.createdAt.toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" })}
                    </p>
                  </div>
                  <OrderControls
                    orderId={order.id}
                    status={order.status}
                    confirmationSentAt={order.confirmationSentAt?.toISOString() ?? null}
                    email={email}
                  />
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

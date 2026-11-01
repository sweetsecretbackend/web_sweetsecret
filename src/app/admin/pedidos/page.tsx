import { db } from "@/lib/db";

// Esqueleto sin diseño (Fase 0). La UI de pedidos se rehace en la Fase 9.
export default async function AdminOrdersPage() {
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } }, items: true },
  });

  return (
    <div>
      <h1>Pedidos</h1>
      {orders.length === 0 && <p>Todavía no hay pedidos.</p>}
      {orders.map((order) => {
        const selections = (s: unknown) =>
          Array.isArray(s)
            ? (s as { label: string; value: string }[])
                .map((x) => `${x.label}: ${x.value}`)
                .join(", ")
            : "";

        return (
          <details key={order.id}>
            <summary>
              #{order.id.slice(0, 8)} · {order.user.email} ·{" "}
              {order.createdAt.toLocaleDateString("es-ES")} · {Number(order.total).toFixed(2)} € ·{" "}
              {order.status}
            </summary>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name} ({Number(item.unitPrice).toFixed(2)} €){item.backorder ? " · POR ENCARGO" : ""}{" "}
                  {selections(item.selections)}
                </li>
              ))}
            </ul>
            <p>
              Envío: {order.shippingFullName}, {order.shippingAddress}, {order.shippingPostalCode}{" "}
              {order.shippingCity} ({order.shippingProvince}), {order.shippingCountry} · Tel.{" "}
              {order.shippingPhone}
            </p>
            <p>
              Pago: {order.paymentCardBrand} ···· {order.paymentCardLast4} · Coste de envío:{" "}
              {order.shippingCost ? Number(order.shippingCost).toFixed(2) : "—"} €
            </p>
            {order.notes && <p>Notas: {order.notes}</p>}
          </details>
        );
      })}
    </div>
  );
}

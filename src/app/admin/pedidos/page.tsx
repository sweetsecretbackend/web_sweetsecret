import { db } from "@/lib/db";
import { OrderRow } from "@/components/admin/OrderRow";

export default async function AdminOrdersPage() {
  let orders: Awaited<ReturnType<typeof fetchOrders>> = [];
  let error: string | null = null;

  try {
    orders = await fetchOrders();
  } catch (err) {
    error = err instanceof Error ? err.message : "Error desconocido";
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
        Pedidos
      </h1>
      <p className="mt-1 text-sm text-[#8a7a6a]">
        Consulta los pedidos realizados por tus clientes.
      </p>

      <div className="mt-6 rounded-2xl border border-[#e4dbd3] bg-[#fffefa]">
        {error && (
          <p className="m-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            No se pudieron cargar los pedidos: {error}
          </p>
        )}

        {!error && orders.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#8a7a6a]">
            Todavía no hay pedidos. Cuando un cliente confirme una compra,
            aparecerá aquí.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-[#a99486]">
                  <th className="px-4 py-3 font-medium" />
                  <th className="px-4 py-3 font-medium">Nº de pedido</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee7df]">
                {orders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={{
                      id: order.id,
                      status: order.status,
                      total: Number(order.total),
                      shippingCost: order.shippingCost ? Number(order.shippingCost) : null,
                      paymentCardBrand: order.paymentCardBrand,
                      paymentCardLast4: order.paymentCardLast4,
                      shippingFullName: order.shippingFullName,
                      shippingAddress: order.shippingAddress,
                      shippingPostalCode: order.shippingPostalCode,
                      shippingCity: order.shippingCity,
                      shippingProvince: order.shippingProvince,
                      shippingCountry: order.shippingCountry,
                      notes: order.notes,
                      createdAt: order.createdAt.toISOString(),
                    }}
                    items={order.items.map((item) => ({
                      id: item.id,
                      quantity: item.quantity,
                      unitPrice: Number(item.unitPrice),
                      boxTypeName: item.boxTypeName,
                      imageUrl: item.imageUrl,
                      selections: Array.isArray(item.selections)
                        ? (item.selections as { slotName: string; ingredientName: string }[])
                        : [],
                    }))}
                    email={order.user.email ?? "—"}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function fetchOrders() {
  return db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { email: true } },
      items: true,
    },
  });
}

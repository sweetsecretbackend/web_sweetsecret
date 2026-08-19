"use client";

import { useState } from "react";

export interface OrderItemWithBox {
  id: string;
  quantity: number;
  unitPrice: number;
  boxTypeName: string;
  imageUrl: string | null;
  selections: { slotName: string; ingredientName: string }[];
}

export interface OrderRowData {
  id: string;
  status: string;
  total: number;
  shippingCost: number | null;
  paymentCardBrand: string | null;
  paymentCardLast4: string | null;
  shippingFullName: string | null;
  shippingAddress: string | null;
  shippingPostalCode: string | null;
  shippingCity: string | null;
  shippingProvince: string | null;
  shippingCountry: string | null;
  notes: string | null;
  createdAt: string;
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  paid: { label: "Pagado", className: "bg-[#dcecdc] text-[#3f6b45]" },
  shipped: { label: "Enviado", className: "bg-[#dbe6f0] text-[#3f5f7d]" },
  cancelled: { label: "Cancelado", className: "bg-[#f7dede] text-[#8a3f3f]" },
};

export function OrderRow({
  order,
  items,
  email,
}: {
  order: OrderRowData;
  items: OrderItemWithBox[];
  email: string;
}) {
  const [open, setOpen] = useState(false);
  const status = STATUS_LABELS[order.status] ?? {
    label: order.status,
    className: "bg-[#f0e6da] text-[#8a7355]",
  };

  const shipping = order.shippingCost ?? 0;
  const subtotal = order.total - shipping;

  return (
    <>
      <tr
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer hover:bg-[#faf6f1]"
      >
        <td className="px-4 py-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className={`h-4 w-4 text-[#8a7a6a] transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </td>
        <td className="px-4 py-3 font-medium text-[#40382d]">
          #{order.id.slice(0, 8).toUpperCase()}
        </td>
        <td className="px-4 py-3 text-[#514539]">{email}</td>
        <td className="px-4 py-3 text-[#514539]">
          {new Date(order.createdAt).toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </td>
        <td className="px-4 py-3 text-[#40382d]">{order.total.toFixed(2)} €</td>
        <td className="px-4 py-3">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
          >
            {status.label}
          </span>
        </td>
      </tr>

      {open && (
        <tr>
          <td colSpan={6} className="bg-[#fdfaf6] px-6 py-5">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div>
                <h3 className="mb-3 font-medium text-[#40382d]">
                  Detalle del pedido
                </h3>
                <div className="flex flex-col divide-y divide-[#eee7df]">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 py-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f5ede3]">
                        {item.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt={item.boxTypeName}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-[#40382d]">
                          {item.boxTypeName}
                        </p>
                        {item.selections.length > 0 && (
                          <p className="text-xs text-[#a99486]">
                            {item.selections.map((s) => s.ingredientName).join(" · ")}
                          </p>
                        )}
                        <p className="text-sm text-[#8a7a6a]">
                          {item.quantity} x {item.unitPrice.toFixed(2)} €
                        </p>
                      </div>
                      <span className="font-medium text-[#40382d]">
                        {(item.quantity * item.unitPrice).toFixed(2)} €
                      </span>
                    </div>
                  ))}
                </div>
                {order.notes && (
                  <div className="mt-4 rounded-lg bg-[#faf3ee] p-3 text-sm text-[#514539]">
                    <p className="mb-1 font-medium text-[#40382d]">
                      Notas del cliente
                    </p>
                    {order.notes}
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-medium text-[#40382d]">
                  Información del pedido
                </h3>
                <div className="flex flex-col gap-4 text-sm">
                  <InfoRow
                    icon={
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 8h18M3 8v9.5A1.5 1.5 0 0 0 4.5 19h15a1.5 1.5 0 0 0 1.5-1.5V8M3 8V6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V8M7 15h4"
                      />
                    }
                    title="Forma de pago"
                    lines={
                      order.paymentCardLast4
                        ? [
                            `Tarjeta ${order.paymentCardBrand ?? ""} terminada en **** ${order.paymentCardLast4}`,
                          ]
                        : ["Sin datos de pago"]
                    }
                  />
                  <InfoRow
                    icon={
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 7.5h11v9H3v-9Zm11 3h4l3 3v3h-7v-6Z"
                      />
                    }
                    title="Envío"
                    lines={[
                      "Envío a domicilio",
                      order.shippingFullName ?? "",
                      order.shippingAddress ?? "",
                      [order.shippingPostalCode, order.shippingCity]
                        .filter(Boolean)
                        .join(" "),
                      [order.shippingProvince, order.shippingCountry]
                        .filter(Boolean)
                        .join(", "),
                    ].filter(Boolean)}
                  />

                  <div className="border-t border-[#eee7df] pt-4">
                    <p className="mb-2 flex items-center gap-2 font-medium text-[#40382d]">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-4 w-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
                      </svg>
                      Resumen
                    </p>
                    <div className="flex flex-col gap-1 text-[#514539]">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{subtotal.toFixed(2)} €</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Envío</span>
                        <span>{shipping.toFixed(2)} €</span>
                      </div>
                      <div className="mt-1 flex justify-between border-t border-[#eee7df] pt-1 font-semibold text-[#40382d]">
                        <span>Total</span>
                        <span>{order.total.toFixed(2)} €</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function InfoRow({
  icon,
  title,
  lines,
}: {
  icon: React.ReactNode;
  title: string;
  lines: string[];
}) {
  return (
    <div className="flex items-start gap-3">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0 text-[#a15a3d]">
        {icon}
      </svg>
      <div>
        <p className="font-medium text-[#40382d]">{title}</p>
        {lines.map((line, i) => (
          <p key={i} className="text-[#8a7a6a]">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

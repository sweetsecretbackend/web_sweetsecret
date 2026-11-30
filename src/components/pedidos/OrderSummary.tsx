import Image from "next/image";
import { Gift } from "lucide-react";
import { formatEuros } from "@/lib/format";
import type { Order, OrderItem } from "@/generated/prisma/client";

// Lo pedido (miniatura, elecciones, cantidad), los totales y la dirección.
// Lo usan /cesta/confirmado y la ficha de un pedido del historial.

const selectionsOf = (s: unknown) => (Array.isArray(s) ? (s as { label: string; value: string }[]) : []);

export function OrderLines({ items }: { items: OrderItem[] }) {
  return (
    <ul className="grid">
      {items.map((item) => {
        const sel = selectionsOf(item.selections)
          .map((s) => s.value)
          .join(" · ");
        return (
          <li key={item.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] gap-4 border-b border-cordel/40 py-4 first:pt-0">
            <div className="relative aspect-square overflow-hidden bg-crema">
              {item.imageUrl ? (
                <Image src={item.imageUrl} alt="" fill sizes="64px" className="object-cover" />
              ) : (
                <Gift aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-6 text-cordel" />
              )}
            </div>
            <div className="grid min-w-0 content-start gap-0.5 text-[15px]">
              <p className="font-medium leading-snug">{item.name}</p>
              {sel && <p className="text-[13px] text-tinta-suave">{sel}</p>}
              {item.backorder && <p className="text-[13px] text-tinta-suave">Por encargo</p>}
              <p className="cifra text-[13px] text-tinta-suave">
                {item.quantity} × {formatEuros(Number(item.unitPrice))}
              </p>
            </div>
            <p className="cifra text-[15px] font-medium">{formatEuros(Number(item.unitPrice) * item.quantity)}</p>
          </li>
        );
      })}
    </ul>
  );
}

export function OrderTotals({ order }: { order: Order }) {
  const shipping = Number(order.shippingCost ?? 0);
  return (
    <dl className="grid gap-2 text-[15px]">
      <div className="flex justify-between text-tinta-suave">
        <dt>Subtotal</dt>
        <dd className="cifra">{formatEuros(Number(order.total) - shipping)}</dd>
      </div>
      <div className="flex justify-between text-tinta-suave">
        <dt>Envío</dt>
        <dd className="cifra">{shipping === 0 ? "Gratis" : formatEuros(shipping)}</dd>
      </div>
      <div className="mt-1 flex items-baseline justify-between border-t border-cordel/50 pt-3">
        <dt className="titular text-[20px]">Total</dt>
        <dd className="cifra text-[22px] font-medium">{formatEuros(Number(order.total))}</dd>
      </div>
    </dl>
  );
}

export function OrderAddress({ order }: { order: Order }) {
  return (
    <div className="grid gap-1 text-[14px] leading-relaxed">
      <p className="rotulo text-[11px] text-tinta-suave">Se envía a</p>
      <p>
        {order.shippingFullName}
        <br />
        {order.shippingAddress}
        <br />
        {order.shippingPostalCode} {order.shippingCity} ({order.shippingProvince})
      </p>
    </div>
  );
}

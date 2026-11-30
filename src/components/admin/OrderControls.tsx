"use client";

import { useState, useTransition } from "react";
import { Check, Mail, RotateCw } from "lucide-react";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";
import { resendOrderConfirmation, setOrderStatus } from "@/app/admin/pedidos/actions";
import { buttonClass } from "./ui";

// Estado del pedido (botones en fila: el actual, en oscuro) y su email de
// confirmación. «Enviado» y «Cancelado» piden confirmar; al marcar como
// enviado se puede mandar el aviso por email.
export function OrderControls({
  orderId,
  status,
  confirmationSentAt,
  email,
}: {
  orderId: string;
  status: string;
  confirmationSentAt: string | null;
  email: string;
}) {
  const [current, setCurrent] = useState(status);
  const [asking, setAsking] = useState<OrderStatus | null>(null);
  const [notify, setNotify] = useState(true);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const apply = (next: OrderStatus, withEmail: boolean) =>
    start(async () => {
      const before = current;
      setCurrent(next);
      setAsking(null);
      const r = await setOrderStatus(orderId, next, withEmail);
      if (!r.ok) {
        setCurrent(before);
        setMessage({ tone: "error", text: r.error });
      } else if (r.emailed === true) setMessage({ tone: "ok", text: `Aviso de envío mandado a ${email}.` });
      else if (r.emailed === false) setMessage({ tone: "error", text: "El estado se ha guardado, pero el email de aviso no ha salido." });
      else setMessage(null);
    });

  const choose = (next: OrderStatus) => {
    if (next === current) return;
    setMessage(null);
    if (next === "shipped" || next === "cancelled") setAsking(next);
    else apply(next, false);
  };

  const resend = () =>
    start(async () => {
      const r = await resendOrderConfirmation(orderId);
      setMessage(r.ok ? { tone: "ok", text: `Confirmación reenviada a ${email}.` } : { tone: "error", text: r.error });
    });

  return (
    <div className="grid gap-4">
      <div>
        <h3 className="mb-2 text-[12px] font-medium uppercase tracking-[0.06em] text-tinta-suave">Estado</h3>
        <div role="radiogroup" aria-label="Estado del pedido" className="flex flex-wrap gap-1.5">
          {ORDER_STATUSES.map((s) => {
            const active = s.value === current;
            return (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={active}
                title={s.hint}
                disabled={pending}
                onClick={() => choose(s.value)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors disabled:opacity-60 ${
                  active ? "bg-tinta text-papel" : "border border-cordel/70 bg-white text-tinta hover:border-tinta"
                }`}
              >
                {active && <Check aria-hidden strokeWidth={2} className="size-3.5" />}
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {asking && (
        <div className="grid gap-3 rounded-[12px] bg-crema px-4 py-3.5 text-[14px]">
          {asking === "shipped" ? (
            <>
              <p className="font-medium">¿Marcar como enviado?</p>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="size-4 accent-tinta" />
                Mandar el aviso de envío por email a {email}
              </label>
            </>
          ) : (
            <p>
              <span className="font-medium">¿Cancelar el pedido?</span> El dinero no se devuelve solo: el reembolso se hace desde Stripe
              (Pagos → el pago → Reembolsar). El stock tampoco vuelve solo.
            </p>
          )}
          <div className="flex gap-2">
            <button type="button" className={buttonClass.primary} onClick={() => apply(asking, asking === "shipped" && notify)}>
              {asking === "shipped" ? "Marcar como enviado" : "Cancelar el pedido"}
            </button>
            <button type="button" className={buttonClass.secondary} onClick={() => setAsking(null)}>
              Volver
            </button>
          </div>
        </div>
      )}

      {message && (
        <p role="status" className={`rounded-[10px] px-3 py-2 text-[13px] ${message.tone === "ok" ? "bg-crema" : "bg-delicias/45 text-[#7a3326]"}`}>
          {message.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-tinta-suave">
        <Mail aria-hidden strokeWidth={1.75} className="size-4" />
        {confirmationSentAt ? (
          <span>
            Confirmación enviada el{" "}
            {new Date(confirmationSentAt).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </span>
        ) : (
          <span className="font-medium text-[#7a3326]">La confirmación no llegó a salir</span>
        )}
        <button type="button" onClick={resend} disabled={pending} className={buttonClass.ghost}>
          <RotateCw aria-hidden strokeWidth={1.75} className="size-3.5" />
          {confirmationSentAt ? "Reenviar" : "Enviar ahora"}
        </button>
      </div>
    </div>
  );
}

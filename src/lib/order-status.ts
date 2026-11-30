// Estados de un pedido y su número visible. Sin dependencias de servidor: lo
// usan el admin (cliente), el historial de pedidos y los emails.
// `label`/`hint`: como los ve la tienda. `customer`/`says`: como los ve quien
// compra (historial, /pedidos).

export const ORDER_STATUSES = [
  { value: "paid", label: "Nuevo", hint: "Pagado, sin preparar", customer: "Recibido", says: "Lo tenemos y pronto empezaremos a prepararlo." },
  { value: "preparing", label: "En preparación", hint: "Preparándose", customer: "En preparación", says: "Lo estamos preparando a mano." },
  { value: "shipped", label: "Enviado", hint: "Se avisa al cliente por email", customer: "Enviado", says: "Ya ha salido y va de camino." },
  { value: "delivered", label: "Entregado", hint: "Terminado", customer: "Entregado", says: "Entregado. ¡Que lo disfrutes!" },
  {
    value: "cancelled",
    label: "Cancelado",
    hint: "El reembolso se hace desde Stripe",
    customer: "Cancelado",
    says: "Este pedido se ha cancelado. Si tienes cualquier duda, escríbenos por Instagram.",
  },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

export const isOrderStatus = (value: string): value is OrderStatus => ORDER_STATUSES.some((s) => s.value === value);

export const statusLabel = (value: string) => ORDER_STATUSES.find((s) => s.value === value)?.label ?? value;

export const statusFor = (value: string) => ORDER_STATUSES.find((s) => s.value === value) ?? ORDER_STATUSES[0];

/** «SS-0007»: el número que ve el cliente (en la web y en los emails). */
export const orderNumber = (number: number) => `SS-${String(number).padStart(4, "0")}`;

/** «visa» → «Visa», «amex» → «American Express»… */
export function cardBrandName(brand: string | null) {
  const names: Record<string, string> = {
    amex: "American Express",
    mastercard: "Mastercard",
    visa: "Visa",
    unionpay: "UnionPay",
    diners: "Diners Club",
    jcb: "JCB",
    discover: "Discover",
  };
  return brand ? (names[brand] ?? brand) : "";
}

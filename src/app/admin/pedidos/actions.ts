"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { isOrderStatus } from "@/lib/order-status";
import { sendOrderShipped } from "@/lib/email";
import { sendOrderEmails } from "@/lib/orders";

// Acciones de los pedidos en el panel: cambiar el estado (al marcarlo como
// enviado se puede mandar el aviso por email) y reenviar la confirmación.

type Result = { ok: true; emailed?: boolean } | { ok: false; error: string };
const DENIED: Result = { ok: false, error: "Solo la administración puede hacer esto." };

async function isAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  return !!session?.user.isAdmin;
}

export async function setOrderStatus(orderId: string, status: string, notify: boolean): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  if (!isOrderStatus(status)) return { ok: false, error: "Estado no válido." };

  const order = await db.order
    .update({ where: { id: orderId }, data: { status }, include: { items: true, user: { select: { email: true, name: true } } } })
    .catch(() => null);
  if (!order) return { ok: false, error: "No se ha encontrado el pedido." };

  let emailed: boolean | undefined;
  if (status === "shipped" && notify) {
    emailed = await sendOrderShipped(order).then(
      () => true,
      (err) => {
        console.error(`[admin] Aviso de envío del pedido ${order.number}:`, err);
        return false;
      },
    );
  }
  revalidatePath("/admin", "layout");
  return { ok: true, emailed };
}

export async function resendOrderConfirmation(orderId: string): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  const sent = await sendOrderEmails(orderId, { notifyShop: false });
  revalidatePath("/admin/pedidos");
  return sent ? { ok: true, emailed: true } : { ok: false, error: "No se ha podido mandar. Mira que el email sea correcto." };
}

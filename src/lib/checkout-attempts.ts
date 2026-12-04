import "server-only";
import { createHash } from "node:crypto";
import { after } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { fulfillCheckout, sendOrderEmails } from "@/lib/orders";

// Intentos de pago (cada «Pagar» abre una sesión de Stripe Checkout y se
// apunta en CheckoutAttempt). Cubren lo que el webhook y la página de vuelta
// solos no cubren:
//
// - Pagó pero no volvió a la web (cerró la pestaña, el navegador no
//   redirigió, volvió con «atrás»…) y el webhook no llegó (en local sin
//   `stripe listen`, o caído): `reconcileAttempts` pregunta a Stripe por sus
//   sesiones abiertas y crea el pedido (y su email) de las que ya están
//   pagadas. Se llama al pagar, al abrir la cesta y en «Mis pedidos».
// - Vuelve atrás desde Stripe y pulsa «Pagar» otra vez:
//     · si esa misma cesta ya está pagada, no se abre otro pago: se le lleva
//       a la confirmación de su pedido;
//     · si hay una sesión abierta con la misma cesta, los mismos datos y el
//       mismo importe, se reutiliza (no se crean pagos repetidos);
//     · si la cesta o los datos han cambiado, la sesión vieja se cancela en
//       Stripe (ya no se puede pagar) y se abre otra.
// - Abre la cesta con lo que ya pagó (no volvió a la confirmación, así que
//   la cesta no se vació): `takePaidCart` lo detecta y se le lleva a la
//   confirmación, que vacía la cesta.

const DAY = 24 * 60 * 60 * 1000;

/** JSON con las claves ordenadas: la misma cesta da siempre el mismo texto. */
function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((value as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

const hash = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 40);

/** Huella de la cesta: qué líneas y cuántas (el orden no importa). */
export function cartKey(lines: { payload: unknown; quantity: number }[]) {
  return hash(
    lines
      .map((l) => stable({ payload: l.payload, quantity: l.quantity }))
      .sort()
      .join("|"),
  );
}

/** Huella de los datos de envío y las notas. */
export function formKey(form: Record<string, string>) {
  return hash(stable(form));
}

const isPaid = (s: Stripe.Checkout.Session) => s.status === "complete" && s.payment_status !== "unpaid";

/** Crea el pedido de una sesión pagada (si no existía) y apunta el intento
 *  como completado. El email sale después de responder. */
async function settlePaid(attemptId: string, sessionId: string) {
  const result = await fulfillCheckout(sessionId);
  if (!result) return null;
  if (result.created) after(() => sendOrderEmails(result.orderId));
  await db.checkoutAttempt.updateMany({ where: { id: attemptId }, data: { status: "complete", orderId: result.orderId } });
  return result;
}

export type OpenAttempt = { id: string; cartKey: string; formKey: string; url: string; session: Stripe.Checkout.Session };

/** Revisa en Stripe los pagos abiertos de esta persona: crea los pedidos de
 *  los que ya están pagados, marca los caducados y devuelve los que siguen
 *  abiertos. Nunca lanza (un fallo de Stripe no debe romper la página). */
export async function reconcileAttempts(userId: string): Promise<OpenAttempt[]> {
  const attempts = await db.checkoutAttempt
    .findMany({
      where: { userId, status: "open", createdAt: { gt: new Date(Date.now() - 2 * DAY) } },
      orderBy: { createdAt: "desc" },
    })
    .catch((err) => {
      console.error("[pago] No se pudieron leer los intentos de pago:", err);
      return [];
    });
  const open: OpenAttempt[] = [];
  for (const attempt of attempts) {
    try {
      const session = await stripe.checkout.sessions.retrieve(attempt.id);
      if (isPaid(session)) await settlePaid(attempt.id, session.id);
      else if (session.status === "expired") await db.checkoutAttempt.update({ where: { id: attempt.id }, data: { status: "expired" } });
      else if (session.status === "open") open.push({ id: attempt.id, cartKey: attempt.cartKey, formKey: attempt.formKey, url: attempt.url, session });
      // complete sin pagar (pago diferido en curso): se queda abierto hasta que Stripe diga algo.
    } catch (err) {
      console.error(`[pago] No se pudo revisar la sesión ${attempt.id}:`, err);
    }
  }
  return open;
}

/** Si esta cesta ya está pagada y el navegador no la ha vaciado, devuelve la
 *  sesión pagada (para llevar a su confirmación) y la marca como avisada. */
export async function takePaidCart(userId: string, key: string): Promise<string | null> {
  const paid = await db.checkoutAttempt.findFirst({
    where: { userId, cartKey: key, status: "complete", cartClearedAt: null, createdAt: { gt: new Date(Date.now() - 2 * DAY) } },
    orderBy: { createdAt: "desc" },
  });
  if (!paid) return null;
  await db.checkoutAttempt.update({ where: { id: paid.id }, data: { cartClearedAt: new Date() } });
  return paid.id;
}

/** La página de vuelta ya vacía la cesta: ese pago no hay que volver a avisarlo. */
export async function markCartCleared(sessionId: string, orderId: string) {
  await db.checkoutAttempt
    .updateMany({ where: { id: sessionId }, data: { status: "complete", orderId, cartClearedAt: new Date() } })
    .catch((err) => console.error("[pago] markCartCleared:", err));
}

/** Cancela en Stripe una sesión abierta que ya no vale (cesta o datos
 *  distintos). Si justo se acababa de pagar, crea su pedido y lo devuelve. */
export async function retireAttempt(attempt: OpenAttempt): Promise<"retired" | "paid"> {
  try {
    await stripe.checkout.sessions.expire(attempt.id);
    await db.checkoutAttempt.update({ where: { id: attempt.id }, data: { status: "expired" } });
    return "retired";
  } catch {
    // Stripe no deja cancelarla: o ya está pagada o ya caducó.
    const session = await stripe.checkout.sessions.retrieve(attempt.id);
    if (isPaid(session)) {
      await settlePaid(attempt.id, session.id);
      return "paid";
    }
    await db.checkoutAttempt.update({ where: { id: attempt.id }, data: { status: "expired" } });
    return "retired";
  }
}

/** Un solo «Pagar» a la vez por persona (doble clic, dos pestañas): un
 *  cerrojo de Postgres mientras dura la función. */
export async function withUserLock<T>(userId: string, fn: () => Promise<T>): Promise<T> {
  return db.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`pago:${userId}`}))::text AS ok`;
      return fn();
    },
    { maxWait: 15_000, timeout: 45_000 },
  );
}

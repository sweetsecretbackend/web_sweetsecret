// Busca en Stripe pagos completados que no tienen pedido en la web (por
// ejemplo, de antes de que existiera CheckoutAttempt, o si el webhook falló
// durante días) y, con --crear, crea sus pedidos y manda sus emails.
//
//   npm run pagos:revisar                  lista los de los últimos 3 días
//   npm run pagos:revisar -- --dias 10     más días
//   npm run pagos:revisar -- --crear       crea los pedidos que falten
//   npm run prod -- npm run pagos:revisar  en producción
import { config } from "dotenv";
config({ path: ".env.local" });

const { db } = await import("../src/lib/db");
const { stripe } = await import("../src/lib/stripe");
const { fulfillCheckout, sendOrderEmails } = await import("../src/lib/orders");

const args = process.argv.slice(2);
const create = args.includes("--crear");
const days = Number(args[args.indexOf("--dias") + 1]) || 3;
const since = Math.floor(Date.now() / 1000) - days * 24 * 60 * 60;

let missing = 0;
for await (const s of stripe.checkout.sessions.list({ created: { gte: since }, limit: 100 })) {
  if (s.status !== "complete" || s.payment_status === "unpaid") continue;
  const order = await db.order.findUnique({ where: { stripeCheckoutSessionId: s.id }, select: { number: true } });
  if (order) continue;
  const userId = s.metadata?.user_id;
  const user = userId ? await db.user.findUnique({ where: { id: userId }, select: { email: true } }) : null;
  const when = new Date(s.created * 1000).toLocaleString("es-ES");
  const amount = ((s.amount_total ?? 0) / 100).toFixed(2);
  if (!user) {
    console.log(`· ${when}  ${amount} €  ${s.id}: la cuenta ya no existe, se salta.`);
    continue;
  }
  missing++;
  if (!create) {
    console.log(`· ${when}  ${amount} €  ${user.email}  ${s.id}: SIN PEDIDO`);
    continue;
  }
  const result = await fulfillCheckout(s.id);
  if (result?.created) {
    const sent = await sendOrderEmails(result.orderId);
    const o = await db.order.findUnique({ where: { id: result.orderId }, select: { number: true } });
    console.log(`✓ ${when}  ${amount} €  ${user.email}: pedido ${o?.number} creado${sent ? " y email enviado" : " (el email falló: reenviar desde el admin)"}.`);
  }
}
if (!missing) console.log(`Ningún pago sin pedido en los últimos ${days} días.`);
else if (!create) console.log(`\n${missing} pago(s) sin pedido. Para crearlos: npm run pagos:revisar -- --crear`);
await db.$disconnect();

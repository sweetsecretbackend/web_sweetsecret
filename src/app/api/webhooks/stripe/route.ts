import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { fulfillCheckout, sendOrderEmails } from "@/lib/orders";

// Webhook de Stripe: un pago confirmado se convierte en pedido
// (fulfillCheckout, también lo llama /cesta/confirmado; nunca se duplica).
// Si algo falla responde 500 y Stripe lo reintenta durante unos días.
//   Local: stripe listen --forward-to localhost:3000/api/webhooks/stripe
export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Falta stripe-signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("[stripe] Firma no válida:", err instanceof Error ? err.message : err);
    return new Response("Firma no válida", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    try {
      const result = await fulfillCheckout(session.id);
      if (result?.created) await sendOrderEmails(result.orderId);
      console.log(`[stripe] ${event.type} ${session.id}: ${result ? (result.created ? "pedido creado" : "ya existía") : "sin pedido (no pagada o sin cuenta)"}`);
    } catch (err) {
      console.error(`[stripe] Error con la sesión ${session.id}:`, err);
      return new Response("Error al crear el pedido", { status: 500 });
    }
  }

  if (event.type === "checkout.session.expired") {
    await db.checkoutAttempt.updateMany({ where: { id: event.data.object.id, status: "open" }, data: { status: "expired" } }).catch(() => {});
  }

  return Response.json({ received: true });
}

import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    console.error("[stripe webhook] Missing stripe-signature header");
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    console.error("[stripe webhook] Signature verification failed:", message);
    return new Response(`Webhook signature verification failed: ${message}`, {
      status: 400,
    });
  }

  console.log(`[stripe webhook] Received event: ${event.type} (${event.id})`);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    try {
      await handleCheckoutCompleted(session);
    } catch (err) {
      console.error("[stripe webhook] Unhandled error processing session", err);
    }
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  console.log(
    `[stripe webhook] checkout.session.completed: session=${session.id} payment_status=${session.payment_status}`,
  );

  if (session.payment_status !== "paid") {
    console.log(
      `[stripe webhook] Skipping session ${session.id}: payment_status is "${session.payment_status}", not "paid"`,
    );
    return;
  }

  const userId = session.metadata?.user_id;
  if (!userId) {
    console.error(
      `[stripe webhook] Skipping session ${session.id}: no user_id in metadata`,
    );
    return;
  }

  // Stripe can deliver the same event more than once — skip if we already
  // turned this session into an order.
  const existing = await db.order.findUnique({
    where: { stripeCheckoutSessionId: session.id },
    select: { id: true },
  });

  if (existing) {
    console.log(
      `[stripe webhook] Order ${existing.id} already exists for session ${session.id}, skipping (duplicate event)`,
    );
    return;
  }

  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
    expand: ["data.price.product"],
    limit: 100,
  });

  let cardBrand: string | null = null;
  let cardLast4: string | null = null;
  if (typeof session.payment_intent === "string") {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(
        session.payment_intent,
        { expand: ["payment_method"] },
      );
      const paymentMethod = paymentIntent.payment_method;
      if (
        paymentMethod &&
        typeof paymentMethod === "object" &&
        paymentMethod.card
      ) {
        cardBrand = paymentMethod.card.brand;
        cardLast4 = paymentMethod.card.last4;
      }
    } catch (err) {
      console.error(
        `[stripe webhook] Failed to retrieve payment_intent ${session.payment_intent}:`,
        err,
      );
    }
  }
  console.log(
    `[stripe webhook] Resolved card: brand=${cardBrand} last4=${cardLast4}`,
  );

  const KINDS = { product: "PRODUCT", box: "BOX", custom: "CUSTOM_GIFT" } as const;

  const orderItems = lineItems.data
    .map((item) => {
      const product = item.price?.product;
      const isRealProduct = typeof product === "object" && product && !product.deleted;
      const stripeProduct = isRealProduct ? (product as Stripe.Product) : null;
      const meta = stripeProduct?.metadata ?? {};
      const kind = KINDS[meta.kind as keyof typeof KINDS];

      if (!kind || !item.quantity) return null;

      let selections: { label: string; value: string }[] = [];
      try {
        selections = JSON.parse(meta.selections ?? "[]");
      } catch {
        selections = [];
      }

      return {
        kind,
        productId: meta.product_id || null,
        boxTypeId: meta.box_type_id || null,
        name: stripeProduct?.name ?? "Artículo",
        imageUrl: stripeProduct?.images?.[0] ?? null,
        selections,
        backorder: meta.backorder === "1",
        quantity: item.quantity,
        unitPrice: (item.price?.unit_amount ?? 0) / 100,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (orderItems.length === 0) {
    console.error(
      `[stripe webhook] Session ${session.id} has 0 matchable order items — line items have no recognizable "kind" metadata`,
    );
  }

  const meta = session.metadata ?? {};

  let order;
  try {
    order = await db.order.create({
      data: {
        userId,
        status: "paid",
        total: (session.amount_total ?? 0) / 100,
        stripeCheckoutSessionId: session.id,
        shippingFullName: meta.shipping_full_name || null,
        shippingPhone: meta.shipping_phone || null,
        shippingAddress: meta.shipping_address || null,
        shippingPostalCode: meta.shipping_postal_code || null,
        shippingCity: meta.shipping_city || null,
        shippingProvince: meta.shipping_province || null,
        shippingCountry: meta.shipping_country || null,
        shippingCost: meta.shipping_cost ? Number(meta.shipping_cost) : null,
        notes: meta.notes || null,
        paymentCardBrand: cardBrand,
        paymentCardLast4: cardLast4,
        items: { create: orderItems },
      },
    });
  } catch (err) {
    console.error(
      `[stripe webhook] Failed to create order from session ${session.id}:`,
      err,
    );
    return;
  }

  console.log(
    `[stripe webhook] ✅ Order ${order.id} created for user ${userId} — total €${((session.amount_total ?? 0) / 100).toFixed(2)}, ${orderItems.length} item(s)`,
  );
}

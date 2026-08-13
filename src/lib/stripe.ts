import Stripe from "stripe";

export const stripe = new Stripe(process.env.SECRET_KEY_STRIPE!, {
  apiVersion: "2026-07-29.dahlia",
});

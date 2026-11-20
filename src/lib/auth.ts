import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";
import { sendVerificationEmail, sendResetPasswordEmail } from "@/lib/email";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Temporarily disabled: Resend is still on the sandbox domain
    // (onboarding@resend.dev), which only delivers to the Resend account
    // owner's own inbox, so real signups would never receive the email and
    // get locked out. Re-enable both this and emailVerification.sendOnSignUp
    // below once a verified sending domain is set via RESEND_FROM_EMAIL.
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail(user.email, url);
    },
  },
  emailVerification: {
    sendOnSignUp: false,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail(user.email, url);
    },
  },
  // Must be last so it can hook into responses and persist the session
  // cookie when auth.api.* is called from Server Actions/Components.
  plugins: [nextCookies()],
  user: {
    additionalFields: {
      // Only ever set server-side (e.g. directly in the DB); never from
      // client-provided signup input.
      isAdmin: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  // En desarrollo, también desde el móvil por Tailscale (https://<equipo>.ts.net).
  trustedOrigins: process.env.NODE_ENV === "development" ? ["https://*.ts.net"] : [],
});

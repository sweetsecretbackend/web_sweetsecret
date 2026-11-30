import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { createEmailVerificationToken } from "better-auth/api";
import { db } from "@/lib/db";
import { sendAlreadyRegisteredEmail, sendResetPasswordEmail, sendVerificationEmail } from "@/lib/email";

// Confirmar el email al registrarse: en desarrollo siempre (el enlace sale
// también en la terminal) y, publicada, solo con un remitente propio
// (RESEND_FROM_EMAIL, dominio verificado en Resend). Con el remitente de
// pruebas de Resend los correos solo llegan al dueño de la cuenta de Resend:
// nadie más podría confirmar y se quedaría sin poder entrar.
export const EMAIL_VERIFICATION = process.env.NODE_ENV !== "production" || Boolean(process.env.RESEND_FROM_EMAIL);

const VERIFY_EXPIRES = 60 * 60 * 24; // 24 h

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Sin confirmar no se entra (registrarse no abre la sesión; la abre el
    // enlace del email).
    requireEmailVerification: EMAIL_VERIFICATION,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail(user.email, url);
    },
    // Registro con un email que ya tiene cuenta: la web responde igual que
    // siempre (no desvela quién está registrado) y el correo lo explica.
    onExistingUserSignUp: async ({ user }) => {
      if (!EMAIL_VERIFICATION) return;
      if (user.emailVerified) await sendAlreadyRegisteredEmail(user.email, user.name).catch(() => {});
      else {
        const token = await createEmailVerificationToken(process.env.BETTER_AUTH_SECRET!, user.email, undefined, VERIFY_EXPIRES);
        const url = `${process.env.BETTER_AUTH_URL}/api/auth/verify-email?token=${token}&callbackURL=${encodeURIComponent("/confirmado")}`;
        await sendVerificationEmail(user.email, user.name, url).catch(() => {});
      }
    },
  },
  emailVerification: {
    sendOnSignUp: EMAIL_VERIFICATION,
    // Entrar sin haber confirmado manda otro enlace.
    sendOnSignIn: EMAIL_VERIFICATION,
    autoSignInAfterVerification: true,
    expiresIn: VERIFY_EXPIRES,
    // Si el correo no sale, el registro sigue («Revisa tu correo» y se puede
    // pedir otro); el fallo queda en el log.
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail(user.email, user.name, url).catch((err) => console.error("[auth] Confirmación:", err));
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

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth, EMAIL_VERIFICATION } from "@/lib/auth";

// Acciones de cuenta: entrar, registrarse, salir y recuperar la contraseña.
// Los formularios usan useActionState: los errores vuelven como estado (sin
// recargar ni perder el email escrito) y el éxito redirige.

export type AuthFormState = {
  error?: string;
  sent?: boolean;
  values?: { name?: string; email?: string };
  next?: string;
} | null;

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email o contraseña incorrectos.",
  INVALID_PASSWORD: "Email o contraseña incorrectos.",
  EMAIL_NOT_VERIFIED: "Aún no has confirmado tu email. Te acabamos de mandar otro enlace: ábrelo y entrarás directamente.",
  USER_ALREADY_EXISTS: "Ya hay una cuenta con ese email. Prueba a entrar.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya hay una cuenta con ese email. Prueba a entrar.",
  PASSWORD_TOO_SHORT: "La contraseña tiene que tener al menos 8 caracteres.",
  PASSWORD_TOO_LONG: "La contraseña es demasiado larga.",
  INVALID_EMAIL: "Ese email no parece válido.",
  INVALID_TOKEN: "El enlace no es válido o ha caducado. Pide uno nuevo.",
};

function errorMessage(err: unknown): string {
  if (err instanceof APIError) {
    const code = (err.body as { code?: string } | undefined)?.code;
    if (code && MESSAGES[code]) return MESSAGES[code];
  }
  console.error("[cuenta]", err);
  return "No se ha podido completar. Inténtalo de nuevo en un momento.";
}

/** Solo rutas internas: evita redirigir fuera de la web con ?next=. */
function safeNext(value: FormDataEntryValue | null): string {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
}

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

/** Adónde lleva el enlace del email de confirmación: /confirmado, que luego
 *  sigue a donde iba (p. ej. la cesta). */
const confirmURL = (next: string) => (next === "/" ? "/confirmado" : `/confirmado?next=${encodeURIComponent(next)}`);

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu email y tu contraseña.", values: { email } };

  try {
    // Sin confirmar, Better Auth manda otro enlace (sendOnSignIn) y da EMAIL_NOT_VERIFIED.
    await auth.api.signInEmail({
      body: { email, password, callbackURL: confirmURL(safeNext(formData.get("next"))) },
      headers: await headers(),
    });
  } catch (err) {
    return { error: errorMessage(err), values: { email } };
  }

  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = text(formData, "name");
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  const values = { name, email };
  if (!name || !email || !password) return { error: "Rellena tu nombre, tu email y una contraseña.", values };

  const next = safeNext(formData.get("next"));
  try {
    // Con confirmación (src/lib/auth.ts), registrarse no abre la sesión: manda
    // el email y la abre su enlace. Si el email ya tiene cuenta, responde igual
    // (no se desvela quién está registrado) y el correo lo explica.
    await auth.api.signUpEmail({ body: { name, email, password, callbackURL: confirmURL(next) }, headers: await headers() });
  } catch (err) {
    return { error: errorMessage(err), values };
  }

  if (EMAIL_VERIFICATION) return { sent: true, values: { email }, next };
  revalidatePath("/", "layout");
  redirect(next);
}

/** Otro enlace de confirmación. Responde igual exista o no la cuenta. */
export async function resendVerification(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email");
  const next = safeNext(formData.get("next"));
  if (!email) return { error: "Escribe tu email.", values: { email } };
  await auth.api.sendVerificationEmail({ body: { email, callbackURL: confirmURL(next) } }).catch((err) => {
    console.error("[cuenta] reenviar confirmación:", err);
  });
  return { sent: true, values: { email }, next };
}

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email");
  if (!email) return { error: "Escribe tu email.", values: { email } };

  // La respuesta es la misma exista o no la cuenta, para que este formulario
  // no sirva para averiguar qué emails están registrados.
  await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" } }).catch((err) => {
    console.error("[cuenta] recuperar contraseña:", err);
  });
  return { sent: true, values: { email } };
}

export async function resetPassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const token = text(formData, "token");
  const newPassword = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (newPassword !== confirm) return { error: "Las contraseñas no coinciden." };

  try {
    await auth.api.resetPassword({ body: { newPassword, token } });
  } catch (err) {
    return { error: errorMessage(err) };
  }

  redirect("/login?aviso=contrasena");
}

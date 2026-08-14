"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";

const ERROR_TRANSLATIONS: Record<string, string> = {
  "Invalid email or password": "Email o contraseña incorrectos.",
  "Email not verified":
    "Tienes que confirmar tu email antes de iniciar sesión. Revisa tu bandeja de entrada.",
  "User already exists": "Ya existe una cuenta con ese email.",
};

function errorMessage(err: unknown): string {
  if (err instanceof APIError) {
    const raw = err.body?.message ?? err.message;
    return ERROR_TRANSLATIONS[raw] ?? raw;
  }
  return err instanceof Error ? err.message : "Ha ocurrido un error.";
}

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
  } catch (err) {
    redirect(`/login?error=${encodeURIComponent(errorMessage(err))}`);
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signup(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("fullName") as string;

  try {
    await auth.api.signUpEmail({
      body: { email, password, name: fullName },
      headers: await headers(),
    });
  } catch (err) {
    redirect(`/signup?error=${encodeURIComponent(errorMessage(err))}`);
  }

  // With email verification disabled (see src/lib/auth.ts), signUpEmail
  // already opens a session, so the user is logged in immediately.
  revalidatePath("/", "layout");
  redirect("/");
}

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  revalidatePath("/", "layout");
  redirect("/");
}

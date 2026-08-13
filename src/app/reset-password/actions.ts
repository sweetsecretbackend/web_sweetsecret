"use server";

import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";

function errorMessage(err: unknown): string {
  if (err instanceof APIError) return err.body?.message ?? err.message;
  return err instanceof Error ? err.message : "Ha ocurrido un error.";
}

export async function resetPassword(formData: FormData) {
  const token = formData.get("token") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (newPassword !== confirmPassword) {
    redirect(
      `/reset-password?token=${encodeURIComponent(token)}&error=${encodeURIComponent(
        "Las contraseñas no coinciden.",
      )}`,
    );
  }

  try {
    await auth.api.resetPassword({ body: { newPassword, token } });
  } catch (err) {
    redirect(
      `/reset-password?token=${encodeURIComponent(token)}&error=${encodeURIComponent(
        errorMessage(err),
      )}`,
    );
  }

  redirect(
    `/login?message=${encodeURIComponent(
      "Tu contraseña se actualizó. Ya puedes iniciar sesión.",
    )}`,
  );
}

"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function requestPasswordReset(formData: FormData) {
  const email = formData.get("email") as string;

  // Errors are swallowed on purpose: the response must be identical whether
  // or not the email is registered, so this form can't be used to check
  // which emails have an account.
  await auth.api
    .requestPasswordReset({ body: { email, redirectTo: "/reset-password" } })
    .catch(() => {});

  redirect(
    `/login?message=${encodeURIComponent(
      "Si ese email está registrado, te enviamos un enlace para restablecer tu contraseña.",
    )}`,
  );
}

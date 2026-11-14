"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, requestPasswordReset, resetPassword, signup } from "@/app/(cuenta)/actions";
import { Field, Notice, Submit } from "./AuthParts";

const linkClass = "underline underline-offset-4 transition-opacity hover:opacity-60";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="grid gap-5">
      {state?.error ? <Notice tone="error">{state.error}</Notice> : notice && <Notice tone="info">{notice}</Notice>}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} autoFocus />
      <Field label="Contraseña" name="password" type="password" autoComplete="current-password" />
      <Link href="/forgot-password" className={`-mt-1 justify-self-end text-[13px] text-tinta-suave ${linkClass}`}>
        ¿Has olvidado tu contraseña?
      </Link>
      <Submit pending="Entrando…">Entrar</Submit>
    </form>
  );
}

export function SignupForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signup, null);
  return (
    <form action={action} className="grid gap-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Nombre" name="name" autoComplete="name" defaultValue={state?.values?.name} autoFocus />
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} />
      <Field label="Contraseña" name="password" type="password" autoComplete="new-password" minLength={8} hint="Mínimo 8 caracteres." />
      <Submit pending="Creando la cuenta…">Crear cuenta</Submit>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(requestPasswordReset, null);
  if (state?.sent) {
    return (
      <div className="grid gap-5">
        <Notice tone="info">
          Si <strong className="font-medium">{state.values?.email}</strong> tiene cuenta, te llegará un correo con un enlace para
          elegir otra contraseña. Mira también en spam.
        </Notice>
        <Link href="/login" className={`text-[14px] ${linkClass}`}>
          Volver a entrar
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} autoFocus />
      <Submit pending="Enviando…">Enviar enlace</Submit>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, null);
  return (
    <form action={action} className="grid gap-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="token" value={token} />
      <Field label="Contraseña nueva" name="password" type="password" autoComplete="new-password" minLength={8} hint="Mínimo 8 caracteres." autoFocus />
      <Field label="Repite la contraseña" name="confirm" type="password" autoComplete="new-password" minLength={8} />
      <Submit pending="Guardando…">Guardar contraseña</Submit>
    </form>
  );
}

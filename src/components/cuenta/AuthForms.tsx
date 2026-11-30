"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { login, requestPasswordReset, resendVerification, resetPassword, signup } from "@/app/(cuenta)/actions";
import { AuthHeading, Field, Notice, Submit } from "./AuthParts";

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
  // Con confirmación de email: el registro termina en «Revisa tu correo».
  if (state?.sent) return <CheckInbox email={state.values?.email ?? ""} next={state.next} />;
  return (
    <div className="grid gap-9">
      <AuthHeading title="cuenta.registro.titulo" text="cuenta.registro.texto" />
    <form action={action} className="grid gap-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Nombre" name="name" autoComplete="name" defaultValue={state?.values?.name} autoFocus />
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} />
      <Field label="Contraseña" name="password" type="password" autoComplete="new-password" minLength={8} hint="Mínimo 8 caracteres." />
      <Submit pending="Creando la cuenta…">Crear cuenta</Submit>
    </form>
    </div>
  );
}

/** Tras registrarse: el enlace va al email; se puede pedir otro. */
function CheckInbox({ email, next }: { email: string; next?: string }) {
  return (
    <div className="grid gap-7">
      <AuthHeading title="cuenta.revisa.titulo" />
      <p className="text-[16px] leading-relaxed">
        Te hemos mandado un enlace a <strong className="font-medium">{email}</strong>. Ábrelo para confirmar tu email y entrarás
        directamente{next === "/cesta" ? ", con tu cesta tal cual" : ""}.
      </p>
      <p className="text-[14px] leading-relaxed text-tinta-suave">
        ¿No te llega? Mira en spam o en promociones. El enlace caduca en 24 horas.
        {process.env.NODE_ENV === "development" && " (En desarrollo, el enlace sale también en la terminal del servidor.)"}
      </p>
      <ResendVerificationForm email={email} next={next} />
    </div>
  );
}

/** Pedir otro enlace de confirmación. Con `email` conocido, solo el botón. */
export function ResendVerificationForm({ email, next }: { email?: string; next?: string }) {
  const [state, action] = useActionState(resendVerification, null);
  // Un rato de espera entre envíos.
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);
  const submit = (formData: FormData) => {
    setWait(30);
    action(formData);
  };

  return (
    <form action={submit} className="grid gap-4">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {state?.sent && <Notice tone="info">Te hemos mandado otro enlace a {state.values?.email}.</Notice>}
      <input type="hidden" name="next" value={next ?? ""} />
      {email ? (
        <input type="hidden" name="email" value={email} />
      ) : (
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} autoFocus />
      )}
      <Submit pending="Enviando…" disabled={wait > 0}>
        {wait > 0 ? `Otro enlace en ${wait} s` : email ? "Mandar otro enlace" : "Mandarme un enlace"}
      </Submit>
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

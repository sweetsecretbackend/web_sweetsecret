import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { AuthHeading } from "@/components/cuenta/AuthParts";
import { LoginForm } from "@/components/cuenta/AuthForms";
import { Txt } from "@/components/edit/SiteContent";

export const metadata: Metadata = { title: "Entrar · Sweet Secret" };

// Avisos fijos que pueden llegar por la URL (nunca texto libre).
const NOTICES: Record<string, string> = {
  contrasena: "Tu contraseña se ha cambiado. Ya puedes entrar con la nueva.",
  comprar: "Entra o crea una cuenta para terminar la compra.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, aviso } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  const session = await auth.api.getSession({ headers: await headers() });
  // Con sesión no tiene sentido entrar otra vez; la admin sí puede verla,
  // para cambiar sus textos y su foto desde el modo edición.
  if (session && !session.user.isAdmin) redirect(nextPath?.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/");

  const signupHref = nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup";

  return (
    <div className="grid gap-9">
      <AuthHeading title="cuenta.entrar.titulo" text="cuenta.entrar.texto" />
      <LoginForm next={nextPath} notice={typeof aviso === "string" ? NOTICES[aviso] : undefined} />
      <div className="grid gap-4 border-t border-cordel/40 pt-7">
        <p className="text-[14px] text-tinta-suave">
          <Txt k="cuenta.entrar.registro" />
        </p>
        <Link href={signupHref} className="pildora pildora-papel border border-tinta/80">
          <span className="pildora-texto">Crear cuenta</span>
          <span className="circulo circulo-tinta">
            <Plus aria-hidden strokeWidth={1.5} className="size-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}

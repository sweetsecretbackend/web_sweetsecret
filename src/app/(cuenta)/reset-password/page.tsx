import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AuthHeading } from "@/components/cuenta/AuthParts";
import { ResetForm } from "@/components/cuenta/AuthForms";

export const metadata: Metadata = { title: "Nueva contraseña · Sweet Secret" };

// Llega desde el enlace del correo (Better Auth añade ?token=). Si el enlace
// caducó, Better Auth manda ?error=INVALID_TOKEN.
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;

  if (typeof token !== "string" || !token || error) {
    return (
      <div className="grid gap-9">
        <AuthHeading title="cuenta.caducado.titulo" text="cuenta.caducado.texto" />
        <Link href="/forgot-password" className="pildora pildora-tinta">
          <span className="pildora-texto">Pedir otro enlace</span>
          <span className="circulo circulo-papel">
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-9">
      <AuthHeading title="cuenta.nueva.titulo" />
      <ResetForm token={token} />
    </div>
  );
}

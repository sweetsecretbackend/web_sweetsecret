import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { AuthHeading } from "@/components/cuenta/AuthParts";
import { ResendVerificationForm } from "@/components/cuenta/AuthForms";

export const metadata: Metadata = { title: "Confirmar email · Sweet Secret" };

// Adonde lleva el enlace del email de confirmación (después de pasar por
// /api/auth/verify-email, que confirma y abre la sesión). Con ?error= el
// enlace no valía (caducado o ya usado): se pide otro.
export default async function ConfirmadoPage({ searchParams }: PageProps<"/confirmado">) {
  const { next, error } = await searchParams;
  const nextPath = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const session = await auth.api.getSession({ headers: await headers() });

  if (error || !session) {
    return (
      <div className="grid gap-9">
        <AuthHeading title="cuenta.caducado.titulo" text="cuenta.confirmar.caducado" />
        <ResendVerificationForm next={nextPath} />
        <p className="border-t border-cordel/40 pt-7 text-[14px] text-tinta-suave">
          ¿Ya lo confirmaste?{" "}
          <Link href={`/login?next=${encodeURIComponent(nextPath)}`} className="text-tinta underline underline-offset-4 hover:opacity-60">
            Entra
          </Link>
        </p>
      </div>
    );
  }

  const toCart = nextPath === "/cesta";
  return (
    <div className="grid gap-9">
      <AuthHeading title="cuenta.confirmado.titulo" text="cuenta.confirmado.texto" />
      <Link href={nextPath} className="pildora pildora-tinta w-full">
        <span className="pildora-texto">{toCart ? "Seguir con mi compra" : nextPath === "/" ? "Ir a la tienda" : "Seguir"}</span>
        <span className="circulo circulo-papel">
          <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
        </span>
      </Link>
    </div>
  );
}

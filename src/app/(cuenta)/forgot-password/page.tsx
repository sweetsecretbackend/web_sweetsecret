import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/cuenta/AuthParts";
import { ForgotForm } from "@/components/cuenta/AuthForms";

export const metadata: Metadata = { title: "Recuperar contraseña · Sweet Secret" };

export default function ForgotPasswordPage() {
  return (
    <div className="grid gap-9">
      <AuthHeading title="cuenta.olvido.titulo" text="cuenta.olvido.texto" />
      <ForgotForm />
      <p className="border-t border-cordel/40 pt-7 text-[14px] text-tinta-suave">
        ¿Te has acordado?{" "}
        <Link href="/login" className="text-tinta underline underline-offset-4 hover:opacity-60">
          Entra
        </Link>
      </p>
    </div>
  );
}

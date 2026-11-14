import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { AuthHeading } from "@/components/cuenta/AuthParts";
import { SignupForm } from "@/components/cuenta/AuthForms";

export const metadata: Metadata = { title: "Crear cuenta · Sweet Secret" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  const session = await auth.api.getSession({ headers: await headers() });
  if (session && !session.user.isAdmin) redirect("/"); // la admin sí la ve (modo edición)

  const loginHref = nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login";

  return (
    <div className="grid gap-9">
      <AuthHeading title="cuenta.registro.titulo" text="cuenta.registro.texto" />
      <SignupForm next={nextPath} />
      <p className="border-t border-cordel/40 pt-7 text-[14px] text-tinta-suave">
        ¿Ya tienes cuenta?{" "}
        <Link href={loginHref} className="text-tinta underline underline-offset-4 hover:opacity-60">
          Entra
        </Link>
      </p>
    </div>
  );
}

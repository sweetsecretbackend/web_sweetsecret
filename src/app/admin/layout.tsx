import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: { template: "%s · Admin · Sweet Secret", default: "Admin · Sweet Secret" } };

// Panel de administración: solo usuarios con isAdmin. Va aparte de la tienda
// (sin su cabecera ni su pie, sin telón de carga ni scroll suave) y pensado
// para escritorio, aunque se puede usar en una pantalla estrecha.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?next=/admin");
  if (!session.user.isAdmin) redirect("/");

  return (
    <div className="min-h-dvh bg-papel text-tinta md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <AdminNav email={session.user.email} newOrders={await db.order.count({ where: { status: "paid" } })} />
      <main className="min-w-0 px-6 pb-24 md:px-10">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>
    </div>
  );
}

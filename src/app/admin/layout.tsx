import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

// Guarda de acceso: solo usuarios con isAdmin. La UI del panel se rehace en la Fase 9.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/login");
  if (!session.user.isAdmin) redirect("/");

  return (
    <div className="pieza pieza-estano p-6">
      <nav>
        Admin: <Link href="/admin">Catálogo</Link> · <Link href="/admin/pedidos">Pedidos</Link>
      </nav>
      {children}
    </div>
  );
}

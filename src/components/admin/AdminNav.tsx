"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Gift, Images, LogOut, Package, Receipt, Sparkles, Tags } from "lucide-react";
import { logout } from "@/app/(cuenta)/actions";

const LINKS = [
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/categorias", label: "Categorías", icon: Tags },
  { href: "/admin/cajas", label: "Cajas", icon: Gift },
  { href: "/admin/regalos", label: "Crea tu regalo", icon: Sparkles },
  { href: "/admin/fotos", label: "Fotos", icon: Images },
  { href: "/admin/pedidos", label: "Pedidos", icon: Receipt },
];

// Menú del panel: a la izquierda en escritorio, arriba en pantallas estrechas.
export function AdminNav({ email, newOrders }: { email: string; newOrders: number }) {
  const pathname = usePathname();
  return (
    <aside className="border-b border-cordel/40 bg-crema/60 md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-4 px-5 py-4 md:block md:px-6 md:py-7">
        <Link href="/admin/productos" className="block">
          <span className="block font-display text-[22px] leading-none">Sweet Secret</span>
          <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-tinta-suave">Administración</span>
        </Link>
      </div>
      <nav aria-label="Panel" className="flex gap-1 overflow-x-auto px-3 pb-3 md:grid md:px-3 md:pb-0">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-11 shrink-0 items-center gap-3 rounded-[10px] px-3.5 text-[14px] font-medium transition-colors ${
                active ? "bg-tinta text-papel" : "text-tinta hover:bg-white"
              }`}
            >
              <Icon aria-hidden strokeWidth={1.75} className="size-[18px]" />
              {label}
              {href === "/admin/pedidos" && newOrders > 0 && (
                <span
                  aria-label={`${newOrders} ${newOrders === 1 ? "nuevo" : "nuevos"}`}
                  className={`cifra ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-semibold ${
                    active ? "bg-papel text-tinta" : "bg-avellana text-papel"
                  }`}
                >
                  {newOrders}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden gap-1 px-3 pb-5 md:grid">
        <p className="px-3.5 pb-2 text-[12px] leading-relaxed text-tinta-suave">
          Los textos y fotos de la web se cambian desde la propia web, con el botón «Editar textos y fotos».
        </p>
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-3 rounded-[10px] px-3.5 text-[14px] hover:bg-white">
          <ExternalLink aria-hidden strokeWidth={1.75} className="size-[18px]" />
          Ver la web
        </a>
        <form action={logout}>
          <button type="submit" className="flex h-10 w-full items-center gap-3 rounded-[10px] px-3.5 text-left text-[14px] hover:bg-white">
            <LogOut aria-hidden strokeWidth={1.75} className="size-[18px]" />
            Cerrar sesión
          </button>
        </form>
        <p className="truncate px-3.5 pt-1 text-[12px] text-tinta-suave">{email}</p>
      </div>
    </aside>
  );
}

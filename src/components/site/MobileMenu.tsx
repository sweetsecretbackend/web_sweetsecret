"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { logout } from "@/app/login/actions";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Productos" },
  { href: "/regalos", label: "Regalos" },
  { href: "/regalos/crea", label: "Crea tu regalo" },
];

// Menú móvil: un panel de piezas que cae sobre la página.
export function MobileMenu({ isLoggedIn, isAdmin }: { isLoggedIn: boolean; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Cerrar al navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="menu-movil"
        aria-label={open ? "Cerrar el menú" : "Abrir el menú"}
        className="pieza pieza-estano pieza-enlace flex items-center justify-center md:hidden"
      >
        <span className="relative size-6">
          <Menu
            aria-hidden
            strokeWidth={1.75}
            className={`absolute inset-0 size-6 transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${open ? "scale-25 opacity-0 blur-[4px]" : ""}`}
          />
          <X
            aria-hidden
            strokeWidth={1.75}
            className={`absolute inset-0 size-6 transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${open ? "" : "scale-25 opacity-0 blur-[4px]"}`}
          />
        </span>
      </button>

      <nav
        id="menu-movil"
        aria-label="Menú"
        inert={!open}
        className={`fixed inset-x-[6px] top-[76px] z-40 grid gap-[6px] transition-[opacity,translate] duration-300 ease-[var(--ease-salida)] md:hidden ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`pieza flex h-16 items-center px-5 font-display text-2xl ${
                active ? "pieza-cobre" : "pieza-estano"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
        <div className="grid grid-cols-2 gap-[6px]">
          {isAdmin && (
            <Link href="/admin" className="pieza pieza-miel flex h-14 items-center px-5 font-semibold">
              Admin
            </Link>
          )}
          {isLoggedIn ? (
            <form action={logout} className={isAdmin ? "" : "col-span-2"}>
              <button type="submit" className="pieza pieza-miel h-14 w-full px-5 text-left font-semibold">
                Cerrar sesión
              </button>
            </form>
          ) : (
            <Link href="/login" className="pieza pieza-miel col-span-2 flex h-14 items-center px-5 font-semibold">
              Entrar o crear cuenta
            </Link>
          )}
        </div>
      </nav>

      {open && (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className="fixed inset-0 top-[70px] z-30 bg-llaga/80 md:hidden"
        />
      )}
    </>
  );
}

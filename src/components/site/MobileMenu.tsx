"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { logout } from "@/app/(cuenta)/actions";
import { lockScroll } from "@/lib/scroll-lock";

// Menú móvil: un panel papel a pantalla completa con los enlaces en grande.
export function MobileMenu({
  links,
  isLoggedIn,
  isAdmin,
}: {
  links: readonly { href: string; label: string }[];
  isLoggedIn: boolean;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // El panel va en un portal: la cabecera usa backdrop-filter, que atraparía un `fixed` dentro.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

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
    const unlock = lockScroll();
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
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
        className="-ml-2 grid size-10 place-items-center md:hidden"
      >
        <span aria-hidden className="relative block h-2.5 w-6">
          <span className="absolute left-0 top-0 h-px w-full bg-current" />
          <span className="absolute bottom-0 left-0 h-px w-full bg-current" />
        </span>
      </button>

      {mounted && createPortal(
      <nav
        id="menu-movil"
        aria-label="Menú"
        inert={!open}
        className={`fixed inset-0 z-50 flex flex-col bg-papel px-4 pb-8 text-tinta transition-[clip-path] duration-700 ease-[var(--ease-salida)] md:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <div className="flex h-16 items-center">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar el menú"
            className="-ml-2 grid size-10 place-items-center"
          >
            <X aria-hidden strokeWidth={1.25} className="size-6" />
          </button>
        </div>
        <ul className="mt-6 grid">
          {links.map((link, i) => (
            <li key={link.href} className="border-b border-cordel/40">
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
                className={`titular flex items-center justify-between py-5 text-[34px] transition-[opacity,translate] duration-500 ease-[var(--ease-salida)] ${
                  open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                }`}
              >
                {link.label}
                <ArrowRight aria-hidden strokeWidth={1.25} className="size-6" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-1 text-[15px]">
          {isLoggedIn && (
            <Link href="/pedidos" className="py-2">
              Mis pedidos
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="py-2">
              Administración
            </Link>
          )}
          {isLoggedIn ? (
            <form action={logout}>
              <button type="submit" className="py-2">
                Cerrar sesión
              </button>
            </form>
          ) : (
            <Link href="/login" className="py-2">
              Entrar o crear cuenta
            </Link>
          )}
          <a href="https://www.instagram.com/sweetsecret.atelier" target="_blank" rel="noopener noreferrer" className="py-2 text-tinta-suave">
            @sweetsecret.atelier
          </a>
        </div>
      </nav>,
      document.body,
      )}
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { logout } from "@/app/(cuenta)/actions";

const iconButton = "grid size-8 place-items-center rounded-full transition-opacity hover:opacity-70";

// Cuenta: sin sesión lleva a entrar; con sesión abre un menú pequeño.
export function AccountMenu({ isLoggedIn, isAdmin }: { isLoggedIn: boolean; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (!isLoggedIn) {
    return (
      <Link href="/login" aria-label="Entrar o crear cuenta" className={`hidden md:grid ${iconButton}`}>
        <UserRound aria-hidden strokeWidth={1.5} className="size-[17px]" />
      </Link>
    );
  }

  return (
    <div ref={root} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Tu cuenta"
        className={iconButton}
      >
        <UserRound aria-hidden strokeWidth={1.5} className="size-[17px]" />
      </button>
      <div
        role="menu"
        inert={!open}
        className={`absolute right-0 top-[calc(100%+12px)] grid min-w-48 origin-top-right gap-0.5 rounded-[var(--radius-tarjeta)] bg-papel p-1.5 text-tinta shadow-[var(--shadow-hoja-alta)] transition-[opacity,scale] duration-200 ease-[var(--ease-salida)] ${
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <Link role="menuitem" href="/pedidos" onClick={() => setOpen(false)} className="rounded-[10px] px-3 py-2.5 text-[14px] hover:bg-crema">
          Mis pedidos
        </Link>
        {isAdmin && (
          <Link role="menuitem" href="/admin" className="rounded-[10px] px-3 py-2.5 text-[14px] hover:bg-crema">
            Administración
          </Link>
        )}
        <form action={logout}>
          <button role="menuitem" type="submit" className="w-full rounded-[10px] px-3 py-2.5 text-left text-[14px] hover:bg-crema">
            Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { logout } from "@/app/login/actions";
import { AdminNavLink } from "@/components/AdminNavLink";

export function MobileMenu({
  isLoggedIn,
  isAdmin,
}: {
  isLoggedIn: boolean;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-[#473d31] transition hover:bg-[#faf3ee]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          className="h-5 w-5"
        >
          {open ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 border-b border-[#eee7df] bg-[#fffefa] px-4 py-4 shadow-md">
          <nav className="flex flex-col gap-1 font-[family-name:var(--font-cormorant)] text-lg text-[#41372d]">
            <Link
              href="/#colecciones"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#faf3ee]"
            >
              Catálogo
            </Link>
            <Link
              href="/#contacto"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#faf3ee]"
            >
              Contacto
            </Link>
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-[#eee7df] pt-3">
            {isAdmin && (
              <div onClick={() => setOpen(false)}>
                <AdminNavLink />
              </div>
            )}
            {isLoggedIn ? (
              <form action={logout}>
                <button
                  type="submit"
                  className="w-full rounded-full border border-[#e4dbd3] px-4 py-2.5 text-sm text-[#40382d] transition hover:border-[#c97e74]"
                >
                  Cerrar sesión
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block w-full rounded-full bg-[#40382d] px-4 py-2.5 text-center text-sm text-white transition hover:bg-[#c97e74]"
              >
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/login/actions";
import { CartBadge } from "@/components/CartBadge";
import { AdminNavLink } from "@/components/AdminNavLink";
import { MobileMenu } from "@/components/MobileMenu";

const NAV_LINK =
  "relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#c97e74] after:transition-all after:duration-300 hover:after:w-full";

const PRIMARY_BUTTON =
  "rounded-full bg-[#40382d] px-4 py-3 text-sm text-white transition hover:bg-[#c97e74]";

const OUTLINE_BUTTON =
  "rounded-full border border-[#e4dbd3] px-4 py-3 text-sm text-[#40382d] transition hover:border-[#c97e74]";

export function Nav({
  isLoggedIn,
  isAdmin,
}: {
  isLoggedIn: boolean;
  isAdmin: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;

    // Hysteresis (different thresholds to turn on vs off) plus rAF
    // throttling: without this, shrinking the header shifts the page
    // content, which can nudge scrollY back and forth across a single
    // threshold and makes the header flicker/shake on a slow scroll.
    const evaluate = () => {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 24 : y > 64));
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(evaluate);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b-2 border-[#e3c4ab] bg-[#fffefa] transition-shadow duration-300 ${
        scrolled ? "shadow-[0_6px_20px_-6px_rgba(90,65,45,0.18)]" : ""
      }`}
    >
      <div className="bg-[#f0d5c7] px-4 py-0.5 text-center text-sm text-[#7a4732]"></div>

      <nav
        className={`relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 transition-[padding] duration-300 ${
          scrolled ? "py-2 sm:py-2.5" : "py-4 sm:py-5"
        }`}
      >
        <MobileMenu isLoggedIn={isLoggedIn} isAdmin={isAdmin} />

        <Link href="/" className="shrink-0">
          <Image
            src="/logo.png"
            alt="Sweet Secret Atelier"
            width={66}
            height={66}
            priority
            className={`rounded-full object-cover transition-all duration-300 ${
              scrolled ? "h-11 w-11 sm:h-12 sm:w-12" : "h-14 w-14 sm:h-20 sm:w-20"
            }`}
          />
        </Link>

        <div className="hidden items-center gap-10 font-[family-name:var(--font-cormorant)] text-lg text-[#41372d] sm:flex">
          <Link href="/#colecciones" className={NAV_LINK}>
            Catálogo
          </Link>
          <Link href="/#contacto" className={NAV_LINK}>
            Contacto
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-4 sm:flex">
            {isAdmin && <AdminNavLink />}
            {isLoggedIn ? (
              <form action={logout}>
                <button type="submit" className={OUTLINE_BUTTON}>
                  Cerrar sesión
                </button>
              </form>
            ) : (
              <Link href="/login" className={PRIMARY_BUTTON}>
                Iniciar sesión
              </Link>
            )}
          </div>

          <CartBadge />
        </div>
      </nav>
    </header>
  );
}

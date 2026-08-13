import Link from "next/link";
import { logout } from "@/app/login/actions";
import { CartBadge } from "@/components/CartBadge";
import { AdminNavLink } from "@/components/AdminNavLink";
import { MobileMenu } from "@/components/MobileMenu";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";

export function Nav({
  isLoggedIn,
  isAdmin,
}: {
  isLoggedIn: boolean;
  isAdmin: boolean;
}) {
  return (
    <header className="border-b-2 border-[#e3c4ab] bg-[#fffefa]">
      <div className="bg-[#f0d5c7] px-4 py-2.5 text-center text-sm text-[#7a4732]">
        Envío gratis en pedidos superiores a {FREE_SHIPPING_THRESHOLD}€ ♥
      </div>

      <nav className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:py-5">
        <Link
          href="/"
          className="font-[family-name:var(--font-cormorant)] leading-none text-[#473d31]"
        >
          <span className="block text-xl font-semibold lowercase tracking-[0.15em] sm:text-2xl sm:tracking-[0.2em]">
            sweet secret
          </span>
          <span className="mt-1.5 block text-center text-xs italic tracking-[0.15em] text-[#8a7a6a] sm:mt-2 sm:text-sm">
            atelier
          </span>
        </Link>

        <div className="hidden items-center gap-10 font-[family-name:var(--font-cormorant)] text-lg text-[#41372d] sm:flex">
          <Link href="/">Catálogo</Link>
          <Link href="/contacto">Contacto</Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-4 sm:flex">
            {isAdmin && <AdminNavLink />}
            {isLoggedIn ? (
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-lg border border-[#d7bcae] px-4 py-3 text-sm text-[#544033] transition hover:bg-[#faf3ee]"
                >
                  Cerrar sesión
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="rounded-lg border border-[#d7bcae] px-4 py-3 text-sm text-[#544033] transition hover:bg-[#faf3ee]"
              >
                Iniciar sesión
              </Link>
            )}
          </div>

          <CartBadge />
          <MobileMenu isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
        </div>
      </nav>
    </header>
  );
}

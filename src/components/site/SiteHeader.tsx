import Link from "next/link";
import { logout } from "@/app/login/actions";
import { CartButton } from "./CartButton";
import { MobileMenu } from "./MobileMenu";
import { Wordmark } from "./Wordmark";
import { getSiteImages } from "@/lib/site-images";

export const NAV_LINKS = [
  { href: "/productos", label: "Productos" },
  { href: "/regalos", label: "Regalos" },
  { href: "/regalos/crea", label: "Crea tu regalo" },
] as const;

// Cenefa superior: la navegación es una hilera de piezas de borde.
export async function SiteHeader({ isLoggedIn, isAdmin }: { isLoggedIn: boolean; isAdmin: boolean }) {
  const { logo } = await getSiteImages();
  return (
    <header className="muro h-16 grid-cols-[1fr_64px_64px] md:h-[72px] md:grid-cols-12">
      <Link
        href="/"
        className="pieza pieza-estano pieza-enlace flex items-center px-5 md:col-span-3"
        aria-label="Sweet Secret, inicio"
      >
        <Wordmark logo={logo} />
      </Link>

      {isAdmin ? (
        <Link
          href="/admin"
          className="pieza pieza-estano pieza-enlace hidden items-center justify-center text-[15px] font-semibold md:flex"
        >
          Admin
        </Link>
      ) : (
        <div className="pieza motivo hidden md:block" aria-hidden />
      )}

      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="pieza pieza-estano pieza-enlace hidden items-center justify-center text-[15px] font-semibold md:col-span-2 md:flex"
        >
          {link.label}
        </Link>
      ))}

      {isLoggedIn ? (
        <div className="hidden md:col-span-1 md:block">
          <form action={logout} className="h-full">
            <button
              type="submit"
              className="pieza pieza-estano pieza-enlace h-full w-full text-[15px] font-semibold"
            >
              Salir
            </button>
          </form>
        </div>
      ) : (
        <Link
          href="/login"
          className="pieza pieza-estano pieza-enlace hidden items-center justify-center text-[15px] font-semibold md:flex"
        >
          Entrar
        </Link>
      )}

      <CartButton />
      <MobileMenu isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
    </header>
  );
}

import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { AccountMenu } from "./AccountMenu";
import { CartButton } from "./CartButton";
import { HeaderShell } from "./HeaderShell";
import { MobileMenu } from "./MobileMenu";
import { Wordmark } from "./Wordmark";

export const NAV_LINKS = [
  { href: "/productos", label: "Productos" },
  { href: "/regalos", label: "Regalos" },
  { href: "/regalos/crea", label: "Crea tu regalo" },
] as const;

// Cabecera: logo, navegación en rótulos y una píldora con la cesta y la cuenta.
// Sobre las páginas que empiezan con foto a sangre flota transparente (ver
// HeaderShell).
export async function SiteHeader() {
  const session = await auth.api.getSession({ headers: await headers() });
  const isLoggedIn = !!session;
  const isAdmin = !!session?.user.isAdmin;

  return (
    <HeaderShell>
      <div className="contenedor grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-20">
        <div className="flex items-center">
          <MobileMenu links={NAV_LINKS} isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
          <Link href="/" aria-label="Sweet Secret, inicio" className="hidden md:block">
            <Wordmark size="cabecera" />
          </Link>
        </div>

        <Link href="/" aria-label="Sweet Secret, inicio" className="md:hidden">
          <Wordmark size="cabecera" />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="rotulo transition-opacity hover:opacity-60">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex justify-end">
          <div data-header-pill className="flex h-9 items-center rounded-full px-1 transition-colors duration-300 md:h-10">
            <CartButton />
            <span aria-hidden className="mx-0.5 hidden h-4 w-px bg-current opacity-30 md:block" />
            <AccountMenu isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
          </div>
        </div>
      </div>
    </HeaderShell>
  );
}

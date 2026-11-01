import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import "./globals.css";
import { auth } from "@/lib/auth";
import { CartProvider } from "@/lib/cart-context";
import { logout } from "@/app/login/actions";

export const metadata: Metadata = {
  title: "Sweet Secret Atelier",
  description: "Productos de bienestar y cajas de regalo",
};

// Esqueleto sin diseño (Fase 0). El header/footer reales llegan en la Fase 2.
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <html lang="es">
      <body>
        <CartProvider>
          <nav>
            <Link href="/">Inicio</Link> · <Link href="/cart">Carrito</Link> ·{" "}
            {session ? (
              <>
                {session.user.isAdmin && (
                  <>
                    <Link href="/admin">Admin</Link> ·{" "}
                  </>
                )}
                <form action={logout} style={{ display: "inline" }}>
                  <button type="submit">Cerrar sesión</button>
                </form>
              </>
            ) : (
              <Link href="/login">Iniciar sesión</Link>
            )}
          </nav>
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}

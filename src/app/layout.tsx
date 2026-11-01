import type { Metadata } from "next";
import { Young_Serif, Hanken_Grotesk } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { auth } from "@/lib/auth";
import { CartProvider } from "@/lib/cart-context";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CartDrawer } from "@/components/site/CartDrawer";

const youngSerif = Young_Serif({
  variable: "--font-young-serif",
  subsets: ["latin"],
  weight: "400",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sweet Secret",
  description: "Velas, joyas, delicias y cajas de regalo, o crea el tuyo pieza a pieza.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <html lang="es" className={`${youngSerif.variable} ${hanken.variable}`}>
      <body className="min-h-dvh p-[var(--spacing-llaga)]">
        <CartProvider>
          <div className="muro min-h-[calc(100dvh-12px)] grid-rows-[auto_1fr_auto]">
            <SiteHeader isLoggedIn={!!session} isAdmin={!!session?.user.isAdmin} />
            <main className="muro content-start">{children}</main>
            <SiteFooter />
          </div>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}

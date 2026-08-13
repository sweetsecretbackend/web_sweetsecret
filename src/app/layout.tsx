import type { Metadata } from "next";
import { Montserrat, Cormorant_Garamond } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { auth } from "@/lib/auth";
import { CartProvider } from "@/lib/cart-context";
import { Nav } from "@/components/Nav";
import { CartDrawer } from "@/components/CartDrawer";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sweet Secret Atelier",
  description: "Cajas de regalo personalizadas",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth.api.getSession({ headers: await headers() });
  const isLoggedIn = !!session;
  const isAdmin = !!session?.user.isAdmin;

  return (
    <html
      lang="es"
      className={`${montserrat.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>
          <Nav isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}

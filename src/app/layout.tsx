import type { Metadata } from "next";
import { Brygada_1918, Work_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getSiteImages } from "@/lib/site-images";
import { getSiteTexts } from "@/lib/site-texts-server";
import { SiteContentProvider } from "@/components/edit/SiteContent";
import { ImageEditor } from "@/components/edit/ImageEditor";
import { EditBar } from "@/components/edit/EditBar";
import { CartDrawer } from "@/components/site/CartDrawer";
import { Loader, LOADER_BOOT_SCRIPT } from "@/components/motion/Loader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Reveals } from "@/components/motion/Reveals";

const brygada = Brygada_1918({
  variable: "--font-brygada",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sweet Secret",
  description: "Velas, joyas, delicias y cajas de regalo, o crea el tuyo pieza a pieza.",
};

// Documento base: fuentes, cesta, scroll suave, animaciones de aparición y la
// pantalla de carga (solo la primera visita de cada sesión). La portada lleva
// su cabecera y pie; el resto de páginas usa el layout de (tienda).
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [images, texts, session] = await Promise.all([
    getSiteImages(),
    getSiteTexts(),
    auth.api.getSession({ headers: await headers() }),
  ]);

  return (
    <html lang="es" className={`${brygada.variable} ${workSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOADER_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <SiteContentProvider texts={texts} images={images} isAdmin={!!session?.user.isAdmin}>
          <CartProvider>
            <SmoothScroll />
            <Reveals />
            {children}
            <CartDrawer />
          </CartProvider>
          <EditBar />
          <ImageEditor />
          <Loader />
        </SiteContentProvider>
      </body>
    </html>
  );
}

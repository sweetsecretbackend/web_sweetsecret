import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { FooterGate } from "@/components/site/FooterGate";

// Páginas de la tienda (todo menos la portada): cabecera, contenido y pie
// (salvo las de FooterGate: /regalos y el constructor de «Crea tu regalo»).
// Las páginas a sangre (como /productos) viven aquí directamente; las de
// contenido centrado, en el grupo (pagina), que añade el contenedor.
export default function TiendaLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <FooterGate>
        <SiteFooter />
      </FooterGate>
    </div>
  );
}

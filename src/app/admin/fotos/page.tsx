import type { Metadata } from "next";
import { PhotoLibrary } from "@/components/fotos/PhotoLibrary";

export const metadata: Metadata = { title: "Fotos" };

// Galería de fotos: todo lo subido a R2. Desde aquí se suben fotos de golpe
// (para tenerlas a mano al editar la web, un producto o una caja) y se
// borran las que no se usan.
export default function FotosPage() {
  return (
    <div className="grid h-[calc(100dvh-1px)] grid-rows-[auto_1fr] gap-6 pt-8 md:pt-10">
      <header className="grid gap-1">
        <h1 className="text-[28px] font-semibold tracking-[-0.01em]">Fotos</h1>
        <p className="text-[14px] text-tinta-suave">
          Las fotos de la web, de los productos y de las cajas. Las que subas aquí salen después en «Galería», al cambiar cualquier foto.
        </p>
      </header>
      <div className="grid min-h-0 pb-6">
        <PhotoLibrary />
      </div>
    </div>
  );
}

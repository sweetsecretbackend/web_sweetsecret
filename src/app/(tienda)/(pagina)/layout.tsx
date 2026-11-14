// Páginas de contenido centrado: el ancho de página y el aire de arriba y abajo.
export default function PaginaLayout({ children }: LayoutProps<"/">) {
  return <div className="contenedor grid flex-1 content-start gap-4 pb-16 pt-4 md:gap-7 md:pb-24">{children}</div>;
}

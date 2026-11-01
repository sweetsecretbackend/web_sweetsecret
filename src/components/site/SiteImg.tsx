import Image from "next/image";
import type { SiteImageData } from "@/lib/site-images";

// Imagen gestionada por la admin, encuadrada con su punto focal y zoom.
// Rellena su contenedor (que debe ser relative y tener tamaño).
export function SiteImg({
  image,
  sizes,
  priority = false,
  className = "",
}: {
  image: SiteImageData;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.url}
      alt={image.alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`foto-pieza object-cover ${className}`}
      style={{
        objectPosition: `${image.focalX}% ${image.focalY}%`,
        transform: image.zoom !== 1 ? `scale(${image.zoom})` : undefined,
        transformOrigin: `${image.focalX}% ${image.focalY}%`,
      }}
    />
  );
}

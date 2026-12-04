"use client";

import Image from "next/image";
import type { SiteImageKey } from "@/lib/catalog";
import { useSiteContent } from "@/components/edit/SiteContent";

// Foto de una posición del sitio (la elige la admin), encuadrada con su punto
// focal y su zoom (por debajo de 1, alejada: se ve más foto de la que cabe y
// sobra marco). El punto focal se queda en el mismo sitio relativo del marco
// (object-position y transform-origin iguales). Rellena su contenedor (que debe ser relative y tener
// tamaño). Sin foto pinta `fallback` (o nada). En modo edición deja una marca
// invisible del tamaño del hueco, que ImageEditor usa para poner su botón.
export function SiteImg({
  k,
  sizes,
  priority = false,
  className = "",
  fallback = null,
}: {
  k: SiteImageKey;
  sizes: string;
  priority?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const { images, editing } = useSiteContent();
  const image = images[k];

  return (
    <>
      {/* Alejada (zoom < 1) la foto no llena el marco: los huecos se rellenan
          con la misma foto, desenfocada, para que no queden franjas planas.
          Misma dirección y tamaños que la principal, así que no es otra descarga. */}
      {image && image.zoom < 1 && (
        <Image
          src={image.url}
          alt=""
          aria-hidden
          fill
          sizes={sizes}
          className="scale-110 object-cover blur-2xl"
        />
      )}
      {image ? (
        <Image
          // Al cambiar de foto en el editor, una imagen nueva (sin arrastrar el
          // estado de carga de la anterior).
          key={image.url}
          src={image.url}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          // Fotos del sitio (fondos grandes): más calidad que el resto.
          quality={90}
          className={`object-cover ${className}`}
          style={{
            objectPosition: `${image.focalX}% ${image.focalY}%`,
            transform: image.zoom !== 1 ? `scale(${image.zoom})` : undefined,
            transformOrigin: `${image.focalX}% ${image.focalY}%`,
          }}
        />
      ) : (
        fallback
      )}
      {editing && <span aria-hidden data-img-slot={k} className="pointer-events-none absolute inset-0" />}
    </>
  );
}

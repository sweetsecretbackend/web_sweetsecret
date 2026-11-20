"use client";

import { getImageProps } from "next/image";
import { preload } from "react-dom";
import { useSiteContent } from "@/components/edit/SiteContent";

// Logo del sitio: el oficial completo (firma + «MORE THAN A GIFT») que suba
// la admin en la posición «logo» o, si aún no hay ninguno, el nombre en la
// tipografía de titulares. La imagen se pinta como máscara del color del
// texto (`currentColor`), así el mismo PNG transparente sale claro sobre el
// telón y la foto de portada y oscuro en la cabecera normal. Por eso tiene que
// tener fondo transparente. En modo edición deja su marca, como <SiteImg>,
// para cambiarlo desde cualquier sitio donde salga.
// Cajas con la proporción del logo oficial (1648×529).
const BOX = {
  cabecera: "aspect-[1648/529] h-11 md:h-[52px]",
  pie: "aspect-[1648/529] w-[min(78vw,320px)] md:w-[max(320px,22vw)]",
  telon: "aspect-[1648/529] w-[min(84vw,640px)]",
  // En la tarjeta oscura del pie (Instagram), encima del titular.
  tarjeta: "aspect-[1648/529] w-[min(62vw,240px)] md:w-[clamp(200px,15vw,340px)]",
};
const TEXT = {
  cabecera: "text-[21px] md:text-[23px]",
  pie: "text-[34px] md:text-[44px]",
  telon: "text-[46px] md:text-[76px]",
  tarjeta: "text-[34px] md:text-[clamp(34px,2.6vw,56px)]",
};

export function Wordmark({
  size,
  center = false,
  className = "",
}: {
  size: keyof typeof BOX;
  /** Centrado en su caja (por defecto, pegado a la izquierda). */
  center?: boolean;
  className?: string;
}) {
  const { images, editing } = useSiteContent();
  const logo = images.logo;
  const marker = editing && <span aria-hidden data-img-slot="logo" className="pointer-events-none absolute inset-0" />;

  if (logo) {
    // Por el optimizador, como todas las fotos (nunca directo a R2).
    const src = getImageProps({ src: logo.url, alt: "", width: 600, height: 160 }).props.src;
    preload(src, { as: "image", fetchPriority: "high" });
    const mask = {
      maskImage: `url("${src}")`,
      maskSize: "contain",
      maskRepeat: "no-repeat",
      maskPosition: center ? "center" : "left center",
    };
    return (
      <span
        data-wordmark
        role="img"
        aria-label={logo.alt || "Sweet Secret"}
        className={`relative block text-tinta ${BOX[size]} ${className}`}
      >
        <span aria-hidden className="absolute inset-0 bg-current" style={{ ...mask, WebkitMaskImage: mask.maskImage, WebkitMaskSize: mask.maskSize, WebkitMaskRepeat: mask.maskRepeat, WebkitMaskPosition: mask.maskPosition }} />
        {marker}
      </span>
    );
  }
  return (
    <span data-wordmark className={`relative block whitespace-nowrap font-display font-medium leading-none tracking-[-0.02em] text-tinta ${TEXT[size]} ${className}`}>
      Sweet Secret
      {marker}
    </span>
  );
}

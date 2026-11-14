"use client";

import Image from "next/image";
import { useSiteContent } from "@/components/edit/SiteContent";

// Logo del sitio: la imagen que suba la admin (posición "logo") o, si aún no
// hay ninguna, el nombre en la tipografía de titulares. En modo edición deja
// su marca, como <SiteImg>, para cambiarlo desde cualquier sitio donde salga.
export function Wordmark({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const { images, editing } = useSiteContent();
  const logo = images.logo;
  const box = { sm: "h-8 w-32 md:h-9 md:w-36", md: "h-10 w-44 md:h-11 md:w-52", lg: "h-14 w-60 md:h-16 md:w-72", xl: "h-20 w-80 md:h-28 md:w-[460px]" }[size];
  const text = { sm: "text-[21px] md:text-[23px]", md: "text-[26px] md:text-[30px]", lg: "text-[34px] md:text-[44px]", xl: "text-[46px] md:text-[76px]" }[size];
  const marker = editing && <span aria-hidden data-img-slot="logo" className="pointer-events-none absolute inset-0" />;

  if (logo) {
    return (
      <span className={`relative block ${box} ${className}`}>
        <Image key={logo.url} src={logo.url} alt={logo.alt || "Sweet Secret"} fill sizes="460px" className="object-contain object-left" />
        {marker}
      </span>
    );
  }
  return (
    <span data-wordmark className={`relative block whitespace-nowrap font-display font-medium leading-none tracking-[-0.02em] text-tinta ${text} ${className}`}>
      Sweet Secret
      {marker}
    </span>
  );
}

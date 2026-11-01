import Image from "next/image";
import type { SiteImageData } from "@/lib/site-images";

// Logo del sitio: la imagen que suba la admin (SiteImage "logo") o, si aún
// no hay ninguna, el nombre en la tipografía de titulares.
export function Wordmark({ logo, className = "" }: { logo?: SiteImageData; className?: string }) {
  if (logo) {
    return (
      <span className={`relative block h-10 w-44 md:h-11 md:w-52 ${className}`}>
        <Image src={logo.url} alt={logo.alt || "Sweet Secret"} fill sizes="208px" className="object-contain object-left" />
      </span>
    );
  }
  return (
    <span className={`font-display text-2xl leading-none text-tinta md:text-[28px] ${className}`}>
      Sweet Secret
    </span>
  );
}

import Link from "next/link";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";
import { Wordmark } from "./Wordmark";
import { getSiteImages } from "@/lib/site-images";

// Zócalo: cierre de la pared.
export async function SiteFooter() {
  const { logo } = await getSiteImages();
  return (
    <footer className="muro grid-cols-2 md:grid-cols-12">
      <div className="pieza pieza-estano col-span-2 flex flex-col justify-between gap-6 p-6 md:col-span-4">
        <Wordmark logo={logo} />
        <p className="max-w-[34ch] text-[15px] text-tinta-suave">
          Velas, joyas, delicias y cajas de regalo, o el tuyo pieza a pieza.
        </p>
      </div>

      <nav aria-label="Pie" className="pieza pieza-estano col-span-2 grid gap-2 p-6 text-[15px] font-semibold md:col-span-3">
        <Link href="/productos" className="w-fit underline-offset-4 hover:underline">Productos</Link>
        <Link href="/regalos" className="w-fit underline-offset-4 hover:underline">Regalos</Link>
        <Link href="/regalos/crea" className="w-fit underline-offset-4 hover:underline">Crea tu regalo</Link>
      </nav>

      <div className="pieza pieza-miel col-span-2 grid content-between gap-4 p-6 md:col-span-3">
        <p className="font-display text-xl leading-tight">Envío a toda España</p>
        <p className="text-[15px]">
          <span className="cifra">{formatEuros(SHIPPING_COST)}</span>, gratis desde{" "}
          <span className="cifra">{formatEuros(FREE_SHIPPING_THRESHOLD)}</span>.
        </p>
      </div>

      <a
        href="https://www.instagram.com/sweetsecret.atelier"
        target="_blank"
        rel="noopener noreferrer"
        className="pieza pieza-naranja pieza-enlace col-span-2 flex items-end p-6 font-semibold md:col-span-2"
      >
        @sweetsecret.atelier
      </a>
    </footer>
  );
}

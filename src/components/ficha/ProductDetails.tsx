import Link from "next/link";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/shipping";
import { formatEuros } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Accordion } from "./Accordion";
import { Txt } from "@/components/edit/SiteContent";

// Bajo el panel de compra: una frase grande con un asterisco que gira al
// bajar (como la referencia) y "Todo sobre el producto" en desplegables.
export function ProductDetails({ product, categoryName }: { product: Product; categoryName: string }) {
  const items = [
    ...(product.description ? [{ title: "Descripción", body: <p>{product.description}</p> }] : []),
    ...(product.variants.length > 0
      ? [{ title: "Opciones", body: <p>{product.variants.map((v) => v.name).join(" · ")}</p> }]
      : []),
    {
      title: "Envío",
      body: (
        <p>
          Enviamos a toda España por <span className="cifra">{formatEuros(SHIPPING_COST)}</span>, y gratis en pedidos desde{" "}
          <span className="cifra">{formatEuros(FREE_SHIPPING_THRESHOLD)}</span>.
        </p>
      ),
    },
    {
      title: "Para regalar",
      body: (
        <p>
          Puedes combinarlo con otros productos en{" "}
          <Link href="/regalos/crea" className="underline underline-offset-4">
            Crea tu regalo
          </Link>{" "}
          y añadir una presentación de regalo, o elegir una de nuestras{" "}
          <Link href="/regalos" className="underline underline-offset-4">
            cajas
          </Link>
          .
        </p>
      ),
    },
  ];

  return (
    <section aria-labelledby="todo-sobre" className="contenedor grid gap-20 py-24 md:gap-28 md:py-36">
      <div className="grid justify-items-center gap-10 text-center">
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          data-reveal="fade"
          className="size-16 animate-[spin_24s_linear_infinite] text-tinta md:size-20"
        >
          {[0, 30, 60, 90, 120, 150].map((a) => (
            <line key={a} x1="50" y1="4" x2="50" y2="96" stroke="currentColor" strokeWidth="1" transform={`rotate(${a} 50 50)`} />
          ))}
        </svg>
        <p data-split className="max-w-[24ch] text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.1] tracking-[-0.02em]">
          <Txt k="ficha.frase" vars={{ categoria: categoryName.toLowerCase() }} />
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-3xl gap-10">
        <h2 id="todo-sobre" data-split className="titular text-center text-[clamp(36px,4vw,60px)]">
          <Txt
            k="ficha.detalles.titulo"
            italicClass="cursiva text-[clamp(32px,3.6vw,54px)] leading-none"
            lineClass="block"
            block
          />
        </h2>
        <Accordion items={items} />
      </div>
    </section>
  );
}

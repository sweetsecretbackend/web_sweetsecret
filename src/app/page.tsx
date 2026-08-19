import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { serializeBoxType } from "@/lib/serialize";

export default async function HomePage() {
  let boxTypes: ReturnType<typeof serializeBoxType>[] = [];
  let error: string | null = null;

  try {
    const rows = await db.boxType.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    });
    boxTypes = rows.map(serializeBoxType);
  } catch (err) {
    error = err instanceof Error ? err.message : "Error desconocido";
  }

  return (
    <div className="w-full flex-1">
      {/* Hero: single, swappable image (currently caja_envuelta.jpg) with an
          overlaid intro instead of a rotating product carousel. */}
      <section className="relative w-full overflow-hidden">
        <div className="relative aspect-[4/5] w-full sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image
            src="/caja_envuelta.jpg"
            alt="Caja de regalo Sweet Secret envuelta"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#fdfbf8]/95 via-[#fdfbf8]/55 to-transparent sm:from-[#fdfbf8]/90 sm:via-[#fdfbf8]/25" />

          <div className="absolute inset-0 flex items-center px-6 sm:px-12 lg:px-20">
            <div className="max-w-md">
              <h1 className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold leading-[1.05] text-[#40382d] sm:text-5xl">
                Regalos que{" "}
                <span className="italic text-[#c97e74]">se sienten</span>
              </h1>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#6b5f52]">
                Cajas personalizadas para momentos que merecen ser recordados.
              </p>
              <a
                href="#colecciones"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#40382d] px-6 py-3 text-sm text-white transition hover:bg-[#c97e74]"
              >
                Descubrir colecciones
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-[#eee7df] bg-[#fffefa] px-6 py-6 text-center sm:grid-cols-4 sm:px-12">
          <TrustItem
            icon={
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5h11v9H3v-9Zm11 3h4l3 3v3h-7v-6Z" />
            }
            title="Envío rápido"
            subtitle="2-3 días laborables"
          />
          <TrustItem
            icon={<path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 7.5 3.3c0 5.4-7.5 10-7.5 10Z" />}
            title="Hecho con amor"
            subtitle="Cada detalle importa"
          />
          <TrustItem
            icon={<path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5v10.5a1 1 0 0 1-1 1h-14.5a1 1 0 0 1-1-1V9Zm0 0V6.75a1 1 0 0 1 1-1h14.5a1 1 0 0 1 1 1V9M12 5.75v15" />}
            title="Personaliza tu caja"
            subtitle="Hazlo único"
          />
          <TrustItem
            icon={<path strokeLinecap="round" strokeLinejoin="round" d="M8 10.5h.01M12 10.5h.01M16 10.5h.01M21 12c0 4.556-4.03 8.25-9 8.25a9.76 9.76 0 0 1-3.16-.52L3 21l1.36-4.09A8.15 8.15 0 0 1 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />}
            title="Atención personalizada"
            subtitle="Estamos para ti"
          />
        </div>
      </section>

      {/* Colecciones: las 3 cajas semi-personalizables */}
      <section id="colecciones" className="scroll-mt-20 border-t border-[#eee7df] px-4 py-14 sm:py-20">
        <div className="mx-auto w-full max-w-6xl text-center">
          <span className="mb-3 block text-xs font-medium uppercase tracking-[0.14em] text-[#c97e74]">
            Elige la ocasión
          </span>
          <h2 className="mx-auto max-w-2xl font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d] sm:text-4xl">
            Tres cajas. Mil formas de{" "}
            <span className="italic text-[#c97e74]">sorprender.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6b5f52]">
            Cada caja tiene su propia personalidad y elementos únicos. Elige la
            que mejor encaje con la ocasión y personalízala a tu gusto.
          </p>

          {error && (
            <p className="mt-8 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              No se pudo cargar el catálogo: {error}
            </p>
          )}

          <div className="mt-10 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-3">
            {boxTypes.map((box) => (
              <BoxCard key={box.id} box={box} />
            ))}
          </div>

          {boxTypes.length > 0 && (
            <p className="mx-auto mt-8 flex max-w-md items-center justify-center gap-2 text-xs text-[#a99486]">
              <span>✦</span>
              Las fotografías muestran inspiraciones del estilo de cada caja.
              El contenido final depende de tus elecciones de personalización.
            </p>
          )}
        </div>
      </section>

      {/* Sobre mí */}
      <section id="nosotras" className="scroll-mt-20 bg-[#f0d5c7] px-4 py-10 text-center sm:py-14">
        <div className="mx-auto flex w-full max-w-xl flex-col items-center">
          <span className="mb-3 block text-xs font-medium uppercase tracking-[0.14em] text-[#8a563e]">
            Sobre Sweet Secret
          </span>
          <blockquote className="font-[family-name:var(--font-cormorant)] text-xl italic leading-snug text-[#423a2c] sm:text-2xl">
            &ldquo;Cuidar de alguien también es saber envolverlo con
            intención.&rdquo;
          </blockquote>
          <p className="mx-auto mt-4 max-w-[52ch] text-sm leading-relaxed text-[#6b5136]">
            Cada caja de Sweet Secret Atelier se prepara a mano, eligiendo con
            cariño cada producto que va dentro, para que quien la reciba sienta
            que ha sido pensada solo para ella.
          </p>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="scroll-mt-20 border-t border-[#e3c4ab] bg-[#f0d5c7] px-4 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-start justify-between gap-8">
          <div>
            <Image
              src="/logo.png"
              alt="Sweet Secret Atelier"
              width={48}
              height={48}
              className="h-11 w-11 rounded-full object-cover"
            />
            <p className="mt-3 max-w-[32ch] text-[13px] font-light text-[#8a7a6a]">
              Cajas de regalo personalizadas, envueltas con cariño y atención
              al detalle.
            </p>
          </div>

          <div className="flex flex-wrap gap-10">
            <div>
              <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.1em] text-[#a99486]">
                Explorar
              </h3>
              <div className="flex flex-col gap-2 text-sm text-[#514539]">
                <Link href="#colecciones" className="hover:text-[#c97e74]">
                  Colecciones
                </Link>
                <Link href="#nosotras" className="hover:text-[#c97e74]">
                  Sobre mí
                </Link>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.1em] text-[#a99486]">
                Contacto
              </h3>
              <div className="flex flex-col gap-2 text-sm text-[#514539]">
                <a
                  href="https://www.instagram.com/sweetsecret.atelier"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#c97e74]"
                >
                  @sweetsecret.atelier
                </a>
                <span className="italic text-[#a99486]">
                  Email: Próximamente
                </span>
                <span className="italic text-[#a99486]">
                  WhatsApp: Próximamente
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-6 w-full max-w-6xl border-t border-[#eee7df] pt-4 text-center text-xs text-[#a99486]">
          © Sweet Secret Atelier — hecho a mano, con cariño.
        </p>
      </section>
    </div>
  );
}

function BoxCard({ box }: { box: ReturnType<typeof serializeBoxType> }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#e4dbd3] bg-[#fffefa] shadow-[0_10px_25px_-15px_rgba(90,65,45,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-16px_rgba(90,65,45,0.4)]">
      <div className="relative aspect-[4/3] w-full bg-[#f5ede3]">
        {box.imageUrl && (
          <Image
            src={box.imageUrl}
            alt={box.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-white">
          Referencia visual
        </span>
        <span className="absolute bottom-3 left-3 rounded-full border border-[#e4dbd3] bg-[#fffefa] px-3 py-1 text-xs font-semibold text-[#40382d] shadow-sm">
          Desde {box.basePrice.toFixed(2)} €
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {box.tagline && (
          <span className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-[#9b7259]">
            {box.tagline}
          </span>
        )}
        <h3 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#40382d]">
          {box.name}
        </h3>
        {box.description && (
          <p className="mt-2 text-sm leading-relaxed text-[#6b5f52]">
            {box.description}
          </p>
        )}
        {box.highlight && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-[#8a563e]">
            <span className="text-[#c97e74]">♡</span>
            {box.highlight}
          </p>
        )}
        <p className="mt-2 text-xs text-[#a99486]">
          Personalizable — el contenido varía según tus elecciones
        </p>

        <Link
          href={`/cajas/${box.slug}`}
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#40382d] px-5 py-3 text-sm text-white transition hover:bg-[#c97e74]"
        >
          Crear mi caja →
        </Link>
      </div>
    </div>
  );
}

function TrustItem({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:items-start sm:gap-2.5 sm:text-left">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        className="h-5 w-5 shrink-0 text-[#c97e74]"
      >
        {icon}
      </svg>
      <div>
        <p className="text-sm font-semibold text-[#40382d]">{title}</p>
        <p className="text-xs text-[#786b61]">{subtitle}</p>
      </div>
    </div>
  );
}

export default function ContactoPage() {
  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-16">
      <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold">
        Contacto
      </h1>
      <p className="mt-2 text-[#6b5b4f]">
        ¿Tienes alguna duda o quieres un pedido personalizado? Escríbenos.
      </p>

      <dl className="mt-10 flex flex-col gap-6 text-[#40382d]">
        <div>
          <dt className="text-sm uppercase tracking-wide text-[#8a7a6a]">
            Instagram
          </dt>
          <dd className="mt-1">
            <a
              href="https://www.instagram.com/sweetsecret.atelier"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              @sweetsecret.atelier
            </a>
          </dd>
        </div>

        <div>
          <dt className="text-sm uppercase tracking-wide text-[#8a7a6a]">Email</dt>
          <dd className="mt-1 text-[#8a7a6a] italic">Próximamente</dd>
        </div>

        <div>
          <dt className="text-sm uppercase tracking-wide text-[#8a7a6a]">
            Teléfono / WhatsApp
          </dt>
          <dd className="mt-1 text-[#8a7a6a] italic">Próximamente</dd>
        </div>
      </dl>
    </div>
  );
}

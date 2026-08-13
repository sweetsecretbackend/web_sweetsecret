import Link from "next/link";
import { requestPasswordReset } from "./actions";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-16">
      <div>
        <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
          Olvidé mi contraseña
        </h1>
        <p className="mt-2 text-sm text-[#6b5f52]">
          Escribe tu email y te mandamos un enlace para elegir una contraseña nueva.
        </p>
      </div>

      <form action={requestPasswordReset} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
          Email
          <input
            name="email"
            type="email"
            required
            className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
          />
        </label>
        <button
          type="submit"
          className="mt-2 h-[46px] rounded-lg bg-[#d99188] text-sm font-semibold text-white transition hover:bg-[#c97e74]"
        >
          Enviar enlace
        </button>
      </form>

      <p className="text-sm text-[#6b5f52]">
        <Link href="/login" className="text-[#8a543c] underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}

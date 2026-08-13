import { resetPassword } from "./actions";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  if (!token) {
    return (
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-4 py-16">
        <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
          Enlace inválido
        </h1>
        <p className="text-sm text-[#6b5f52]">
          Este enlace de restablecimiento de contraseña no es válido o ya ha caducado.
          Pide uno nuevo desde{" "}
          <a href="/forgot-password" className="text-[#8a543c] underline">
            aquí
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-16">
      <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
        Elige una contraseña nueva
      </h1>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <form action={resetPassword} className="flex flex-col gap-4">
        <input type="hidden" name="token" value={token} />
        <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
          Contraseña nueva
          <input
            name="newPassword"
            type="password"
            required
            minLength={6}
            className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
          Confirma la contraseña
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={6}
            className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
          />
        </label>
        <button
          type="submit"
          className="mt-2 h-[46px] rounded-lg bg-[#d99188] text-sm font-semibold text-white transition hover:bg-[#c97e74]"
        >
          Guardar contraseña
        </button>
      </form>
    </div>
  );
}

import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { login, signup } from "../login/actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <>
      {/* Mobile: blurred-background card with animated login/signup toggle */}
      <div className="flex flex-1 md:hidden">
        <AuthCard
          initialMode="signup"
          loginAction={login}
          signupAction={signup}
          signupError={error}
        />
      </div>

      {/* Desktop: original split-panel layout, unchanged */}
      <div className="hidden flex-1 md:flex">
        <AuthSplitLayout imageSrc="/inicio-sesion.jpg">
        <h1 className="py-4 font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
            Crear cuenta
          </h1>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <form action={signup} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
              Nombre
              <input
                name="fullName"
                type="text"
                required
                className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
              Email
              <input
                name="email"
                type="email"
                required
                className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
              Contraseña
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              />
            </label>
            <button
              type="submit"
              className="mt-2 h-[46px] rounded-full bg-[#40382d] text-sm font-semibold text-white transition hover:bg-[#c97e74]"
            >
              Registrarme
            </button>
          </form>

          <p className="text-sm text-[#6b5f52]">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="text-[#8a543c] underline">
              Inicia sesión
            </Link>
          </p>
        </AuthSplitLayout>
      </div>
    </>
  );
}

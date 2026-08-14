import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { login, signup } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  return (
    <>
      {/* Mobile: blurred-background card with animated login/signup toggle */}
      <div className="flex flex-1 md:hidden">
        <AuthCard
          initialMode="login"
          loginAction={login}
          signupAction={signup}
          loginError={error}
          loginMessage={message}
        />
      </div>

      {/* Desktop: original split-panel layout, unchanged */}
      <div className="hidden flex-1 md:flex">
        <AuthSplitLayout imageSrc="/inicio-sesion2.jpg">
          <h1 className="py-4 font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
            Iniciar sesión
          </h1>

          {message && (
            <p className="rounded-lg bg-[#faece7] px-3 py-2 text-sm text-[#8a543c]">
              {message}
            </p>
          )}
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <form action={login} className="flex flex-col gap-4">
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
                className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              />
            </label>
            <Link href="/forgot-password" className="self-end text-sm text-[#8a543c] underline">
              ¿Olvidaste tu contraseña?
            </Link>
            <button
              type="submit"
              className="mt-2 h-[46px] rounded-full bg-[#40382d] text-sm font-semibold text-white transition hover:bg-[#c97e74]"
            >
              Entrar
            </button>
          </form>

          <p className="text-sm text-[#6b5f52]">
            ¿No tienes cuenta?{" "}
            <Link href="/signup" className="text-[#8a543c] underline">
              Regístrate
            </Link>
          </p>
        </AuthSplitLayout>
      </div>
    </>
  );
}

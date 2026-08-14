"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Mode = "login" | "signup";

const INPUT =
  "rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]";
const SUBMIT_BUTTON =
  "mt-2 h-[46px] rounded-full bg-[#40382d] text-sm font-semibold text-white transition hover:bg-[#c97e74]";

export function AuthCard({
  initialMode,
  loginAction,
  signupAction,
  loginError,
  loginMessage,
  signupError,
}: {
  initialMode: Mode;
  loginAction: (formData: FormData) => void;
  signupAction: (formData: FormData) => void;
  loginError?: string;
  loginMessage?: string;
  signupError?: string;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/inicio-sesion2.jpg"
          alt=""
          fill
          priority
          className="scale-110 object-cover blur-m"
        />
        <div className="absolute inset-0 bg-[#40382d]/45" />
      </div>

      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
          Bienvenido a Sweet Secret
        </h1>

        <div className="overflow-hidden rounded-2xl bg-[#fffefa] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]">
          <div
            className="flex w-[200%] items-start transition-transform duration-500 ease-in-out"
            style={{ transform: mode === "login" ? "translateX(0%)" : "translateX(-50%)" }}
          >
            <div className="w-1/2 shrink-0 p-6">
              <h2 className="mb-5 font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#40382d]">
                Iniciar sesión
              </h2>

              {loginMessage && (
                <p className="mb-4 rounded-lg bg-[#faece7] px-3 py-2 text-sm text-[#8a543c]">
                  {loginMessage}
                </p>
              )}
              {loginError && (
                <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {loginError}
                </p>
              )}

              <form action={loginAction} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
                  Email
                  <input name="email" type="email" required className={INPUT} />
                </label>
                <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
                  Contraseña
                  <input name="password" type="password" required className={INPUT} />
                </label>
                <Link
                  href="/forgot-password"
                  className="self-end text-sm text-[#8a543c] underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
                <button type="submit" className={SUBMIT_BUTTON}>
                  Entrar
                </button>
              </form>

              <p className="mt-4 text-center text-sm text-[#6b5f52]">
                ¿No tienes cuenta?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="text-[#8a543c] underline"
                >
                  Regístrate
                </button>
              </p>
            </div>

            <div className="w-1/2 shrink-0 p-6">
              <h2 className="mb-5 font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#40382d]">
                Crear cuenta
              </h2>

              {signupError && (
                <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {signupError}
                </p>
              )}

              <form action={signupAction} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
                  Nombre
                  <input name="fullName" type="text" required className={INPUT} />
                </label>
                <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
                  Email
                  <input name="email" type="email" required className={INPUT} />
                </label>
                <label className="flex flex-col gap-1.5 text-sm text-[#514539]">
                  Contraseña
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    className={INPUT}
                  />
                </label>
                <button type="submit" className={SUBMIT_BUTTON}>
                  Registrarme
                </button>
              </form>

              <p className="mt-4 text-center text-sm text-[#6b5f52]">
                ¿Ya tienes cuenta?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-[#8a543c] underline"
                >
                  Inicia sesión
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

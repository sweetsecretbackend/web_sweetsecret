import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteImg } from "@/components/site/SiteImg";

// Páginas de cuenta (entrar, registrarse, recuperar la contraseña): solo la
// cabecera y, debajo, a pantalla completa sobre crema, la foto `cuenta` a la
// izquierda (solo escritorio) y el formulario en una tarjeta blanca. Sin pie:
// aquí solo se entra o se crea la cuenta.
export default function CuentaLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-crema">
      <SiteHeader />
      <main className="grid flex-1 md:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-kraft md:block">
          <div className="absolute inset-0 animate-[acercar_1.8s_var(--ease-salida)_both]">
            <SiteImg k="cuenta" sizes="50vw" priority />
          </div>
        </div>

        <div className="grid place-items-center px-3 py-6 md:px-10 md:py-16">
          <div
            data-reveal="fade"
            data-delay="0.15"
            className="w-full max-w-[480px] rounded-[var(--radius-tarjeta)] bg-white px-5 py-9 shadow-[0_30px_70px_-50px_rgb(60_40_10/0.35)] md:px-11 md:py-12"
          >
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

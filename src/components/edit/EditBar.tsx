"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Check, LoaderCircle, PencilLine, RotateCcw, TriangleAlert, X } from "lucide-react";
import { SITE_TEXTS } from "@/lib/site-texts";
import { EDIT_FLAG, useSiteContent } from "./SiteContent";

// Barra de la admin en la web pública: un botón para entrar en el modo
// edición y, dentro, las instrucciones, el estado del último guardado y
// "Terminar". Entrar y salir recarga la página (sin telón ni apariciones),
// para que todo esté quieto y a la vista mientras se edita. Las fotos se
// editan con ImageEditor.
export function EditBar() {
  const { isAdmin, editing, status, setStatus, activeText } = useSiteContent();
  const pathname = usePathname();

  // Pone en el texto que se está escribiendo su texto original y lo guarda
  // (al guardarse igual que el original, se borra lo guardado).
  const restoreOriginal = () => {
    const field = document.querySelector<HTMLElement>("[contenteditable][data-txt]");
    if (!field || !activeText) return;
    field.textContent = SITE_TEXTS[activeText].default;
    field.blur();
  };

  // Dentro del modo edición, pulsar un texto que está dentro de un enlace no
  // navega: lo abre para editar.
  useEffect(() => {
    if (!editing) return;
    const stop = (e: MouseEvent) => {
      if ((e.target as Element).closest?.("[data-txt]")) e.preventDefault();
    };
    document.addEventListener("click", stop, true);
    return () => document.removeEventListener("click", stop, true);
  }, [editing]);

  // El aviso de "Guardado" se va solo.
  useEffect(() => {
    if (status?.kind !== "saved") return;
    const t = window.setTimeout(() => setStatus(null), 2600);
    return () => window.clearTimeout(t);
  }, [status, setStatus]);

  if (!isAdmin || pathname.startsWith("/admin")) return null;

  const toggle = (on: boolean) => {
    try {
      if (on) sessionStorage.setItem(EDIT_FLAG, "1");
      else sessionStorage.removeItem(EDIT_FLAG);
    } catch {}
    window.location.reload();
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => toggle(true)}
        className="fixed bottom-5 left-1/2 z-[60] hidden h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-tinta px-5 text-[12px] font-medium uppercase tracking-[0.06em] text-papel shadow-[0_12px_30px_-10px_rgb(30_22_14/0.6)] transition-[scale] duration-200 hover:scale-[1.03] active:scale-[0.98] md:flex"
      >
        <PencilLine aria-hidden strokeWidth={1.5} className="size-4" />
        Editar textos y fotos
      </button>
    );
  }

  return (
    <div
      role="region"
      aria-label="Modo edición"
      data-edit-ui
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-papel/10 bg-tinta text-papel shadow-[0_-12px_30px_-16px_rgb(30_22_14/0.5)]"
    >
      <div className="contenedor flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.06em]">
          <PencilLine aria-hidden strokeWidth={1.5} className="size-4" />
          Modo edición
        </p>
        <p className="min-w-0 flex-1 text-[13px] text-papel/70">
          Pulsa un texto o una foto para cambiarlo. En los textos: <Kbd>Intro</Kbd> guarda,{" "}
          <Kbd>Mayús</Kbd>+<Kbd>Intro</Kbd> salta de línea, <code className="text-papel">*así*</code> va en cursiva,{" "}
          <Kbd>Esc</Kbd> deshace. Si lo dejas vacío, el texto desaparece de la web.
        </p>
        {activeText && (
          <button
            type="button"
            // Sin quitar el foco al texto (si no, se guardaría antes de tiempo).
            onMouseDown={(e) => e.preventDefault()}
            onClick={restoreOriginal}
            className="flex h-10 items-center gap-2 rounded-full border border-papel/40 px-4 text-[12px] font-medium uppercase tracking-[0.06em] transition-colors hover:border-papel hover:bg-papel/10"
          >
            <RotateCcw aria-hidden strokeWidth={1.5} className="size-4" />
            Volver al original
          </button>
        )}
        <p aria-live="polite" className="flex min-h-5 items-center gap-1.5 text-[13px]">
          {status?.kind === "saving" && (
            <>
              <LoaderCircle aria-hidden className="size-4 animate-spin" /> Guardando…
            </>
          )}
          {status?.kind === "saved" && (
            <>
              <Check aria-hidden className="size-4" /> Guardado: {status.label}
            </>
          )}
          {status?.kind === "error" && (
            <span className="flex items-center gap-1.5 text-[#f0b7ae]">
              <TriangleAlert aria-hidden className="size-4" /> {status.error}
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={() => toggle(false)}
          className="flex h-10 items-center gap-2 rounded-full bg-papel px-5 text-[12px] font-medium uppercase tracking-[0.06em] text-tinta transition-[scale] duration-200 hover:scale-[1.03] active:scale-[0.98]"
        >
          <X aria-hidden strokeWidth={1.5} className="size-4" />
          Terminar
        </button>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded-[4px] border border-papel/30 px-1 py-px font-sans text-[11px] text-papel">{children}</kbd>;
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, ExternalLink, LoaderCircle, Trash2, TriangleAlert } from "lucide-react";
import { buttonClass } from "./ui";

export type SaveStatus = { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "error"; message: string };

/** Avisa al cerrar o recargar la pestaña con cambios sin guardar, y guarda con Ctrl/Cmd+S. */
export function useFormShortcuts(dirty: boolean, save: () => void) {
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("keydown", onKey);
    };
  }, [dirty, save]);
}

/** Barra fija de arriba: volver, título, estado y «Guardar». */
export function FormHeader({
  backHref,
  backLabel,
  title,
  subtitle,
  viewHref,
  dirty,
  status,
  onSave,
  isNew,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  viewHref?: string;
  dirty: boolean;
  status: SaveStatus;
  onSave: () => void;
  isNew: boolean;
}) {
  const saving = status.kind === "saving";
  return (
    <div className="sticky top-0 z-20 -mx-6 mb-6 border-b border-cordel/40 bg-papel/95 px-6 py-4 backdrop-blur md:-mx-10 md:px-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1">
          <Link href={backHref} className="mb-1 inline-flex items-center gap-1.5 text-[13px] text-tinta-suave hover:text-tinta">
            <ArrowLeft aria-hidden className="size-3.5" />
            {backLabel}
          </Link>
          <h1 className="truncate text-[22px] font-semibold leading-tight">{title}</h1>
          {subtitle && <p className="text-[13px] text-tinta-suave">{subtitle}</p>}
        </div>
        <p aria-live="polite" className="flex items-center gap-1.5 text-[13px]">
          {status.kind === "saving" && (
            <>
              <LoaderCircle aria-hidden className="size-4 animate-spin" /> Guardando…
            </>
          )}
          {status.kind === "saved" && !dirty && (
            <span className="flex items-center gap-1.5 text-tinta">
              <Check aria-hidden className="size-4" /> Guardado
            </span>
          )}
          {status.kind === "error" && (
            <span className="flex items-center gap-1.5 text-[#8f3a2e]">
              <TriangleAlert aria-hidden className="size-4" /> {status.message}
            </span>
          )}
          {dirty && status.kind !== "saving" && status.kind !== "error" && <span className="text-tinta-suave">Cambios sin guardar</span>}
        </p>
        {viewHref && (
          <a href={viewHref} target="_blank" rel="noopener noreferrer" className={buttonClass.secondary}>
            <ExternalLink aria-hidden className="size-4" />
            Ver en la web
          </a>
        )}
        <button type="button" onClick={onSave} disabled={saving || (!dirty && !isNew)} className={`${buttonClass.primary} min-w-32`}>
          {saving ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          {isNew ? "Crear" : "Guardar"}
          <kbd className="hidden rounded border border-papel/30 px-1 font-sans text-[11px] opacity-70 lg:inline">Ctrl S</kbd>
        </button>
      </div>
    </div>
  );
}

/** Borrar, con confirmación en el sitio (sin ventanas emergentes). */
export function DeleteZone({
  what,
  explanation,
  onDelete,
}: {
  what: string;
  explanation: React.ReactNode;
  onDelete: () => Promise<string | null>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="rounded-[16px] border border-[#d9b3aa] bg-white p-5 md:p-6">
      <h2 className="text-[16px] font-semibold">Borrar {what}</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-tinta-suave">{explanation}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!confirming ? (
          <button type="button" onClick={() => setConfirming(true)} className={`${buttonClass.secondary} border-[#d9b3aa] text-[#8f3a2e] hover:border-[#8f3a2e]`}>
            <Trash2 aria-hidden className="size-4" />
            Borrar {what}
          </button>
        ) : (
          <>
            <span className="text-[14px] font-medium">¿Seguro? No se puede deshacer.</span>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError(await onDelete());
                setBusy(false);
              }}
              className={buttonClass.danger}
            >
              {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              Sí, borrar
            </button>
            <button type="button" disabled={busy} onClick={() => setConfirming(false)} className={buttonClass.secondary}>
              Cancelar
            </button>
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-[#8f3a2e]">
          {error}
        </p>
      )}
    </section>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ImagePlus, LoaderCircle, Search, Trash2, Upload, X } from "lucide-react";
import { deleteLibraryPhoto, listLibrary, type LibraryPhoto } from "@/lib/photo-library-actions";
import { thumb, uploadPhoto } from "@/lib/upload-photo";

// Galería de fotos: todo lo subido a R2 (fotos del sitio, productos, cajas y
// lo subido aquí). Se suben varias de golpe (pulsando o soltándolas), se
// buscan por nombre y se borran las que no usa nada. Con `onPick`, pulsar una
// la elige (desde el modo edición o el formulario de un producto o caja).

type Filter = "todas" | "libres";

export function PhotoLibrary({
  onPick,
  current,
  autoFocusSearch = false,
}: {
  onPick?: (url: string) => void;
  /** La foto puesta ahora (se marca). */
  current?: string | null;
  autoFocusSearch?: boolean;
}) {
  const [photos, setPhotos] = useState<LibraryPhoto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("todas");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failures, setFailures] = useState<string[]>([]);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const result = await listLibrary();
    if (result.ok) {
      setPhotos(result.photos);
      setError(null);
    } else setError(result.error);
  }, []);

  useEffect(() => {
    // Carga inicial de la galería (acción del servidor).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- los setState van tras el await
    void load();
  }, [load]);

  const upload = async (files: FileList | File[] | null | undefined) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));
    if (!list.length || progress) return;
    setFailures([]);
    setProgress({ done: 0, total: list.length });
    const added: string[] = [];
    const failed: string[] = [];
    for (const [i, file] of list.entries()) {
      try {
        added.push(await uploadPhoto(file, { folder: "biblioteca" }));
      } catch (err) {
        failed.push(`${file.name}: ${err instanceof Error ? err.message : "no se pudo subir."}`);
      }
      setProgress({ done: i + 1, total: list.length });
    }
    setFailures(failed);
    setFresh(new Set(added));
    setFilter("todas");
    setQuery("");
    await load();
    setProgress(null);
    if (input.current) input.current.value = "";
  };

  const remove = async (url: string) => {
    setDeleting(url);
    const result = await deleteLibraryPhoto(url);
    setDeleting(null);
    setConfirming(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPhotos((list) => list?.filter((p) => p.url !== url) ?? null);
  };

  const q = query.trim().toLowerCase();
  const shown = (photos ?? []).filter((p) => (filter === "libres" ? p.uses.length === 0 : true) && (!q || p.name.toLowerCase().includes(q)));
  const free = (photos ?? []).filter((p) => p.uses.length === 0).length;

  return (
    <div
      className="relative grid min-h-0 grid-rows-[auto_1fr] gap-4"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void upload(e.dataTransfer.files);
      }}
    >
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Buscar por nombre</span>
            <Search aria-hidden strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-tinta-suave" />
            <input
              type="search"
              value={query}
              autoFocus={autoFocusSearch}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre"
              className="h-10 w-full rounded-full border border-cordel/70 bg-white pl-10 pr-4 text-[14px] focus:border-tinta focus-visible:outline-none"
            />
          </label>
          <div role="group" aria-label="Mostrar" className="flex h-10 rounded-full border border-cordel/70 bg-white p-1 text-[13px]">
            {(["todas", "libres"] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3.5 font-medium transition-colors ${filter === f ? "bg-tinta text-papel" : "text-tinta-suave hover:text-tinta"}`}
              >
                {f === "todas" ? `Todas${photos ? ` · ${photos.length}` : ""}` : `Sin usar${photos ? ` · ${free}` : ""}`}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={!!progress}
            className="flex h-10 items-center gap-2 rounded-full bg-tinta px-5 text-[13px] font-medium text-papel transition-[scale,opacity] hover:scale-[1.03] disabled:opacity-50"
          >
            {progress ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Upload aria-hidden strokeWidth={1.5} className="size-4" />}
            {progress ? `Subiendo ${progress.done} de ${progress.total}…` : "Subir fotos"}
          </button>
          <input
            ref={input}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => void upload(e.target.files)}
          />
        </div>
        <p className="text-[12px] text-tinta-suave">
          {onPick ? "Pulsa una foto para elegirla. " : ""}
          Puedes subir varias a la vez (o soltarlas aquí): se reducen y se guardan en WebP. Cambiar o quitar una foto de la web no la borra
          de aquí; solo se pueden borrar las que no se usan en ningún sitio.
        </p>
        {error && (
          <p role="alert" className="flex items-start justify-between gap-3 rounded-[10px] bg-delicias/40 px-3.5 py-2.5 text-[13px] text-[#6e2f26]">
            {error}
            <button type="button" onClick={() => setError(null)} aria-label="Cerrar el aviso" className="shrink-0">
              <X aria-hidden className="size-4" />
            </button>
          </p>
        )}
        {failures.length > 0 && (
          <div role="alert" className="rounded-[10px] bg-delicias/40 px-3.5 py-2.5 text-[13px] text-[#6e2f26]">
            <p className="font-medium">No se pudieron subir {failures.length === 1 ? "esta foto" : `estas ${failures.length} fotos`}:</p>
            <ul className="mt-1 list-disc pl-5">
              {failures.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div data-lenis-prevent className="min-h-0 overflow-y-auto overscroll-contain">
        {!photos && !error ? (
          <p className="flex items-center gap-2 py-10 text-[14px] text-tinta-suave">
            <LoaderCircle aria-hidden className="size-4 animate-spin" /> Cargando la galería…
          </p>
        ) : shown.length === 0 ? (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="grid w-full justify-items-center gap-2 rounded-[14px] border border-dashed border-cordel px-6 py-14 text-center text-[14px] text-tinta-suave transition-colors hover:border-tinta"
          >
            <ImagePlus aria-hidden strokeWidth={1.25} className="size-8" />
            {photos?.length ? "Ninguna foto coincide." : "Aún no hay fotos. Pulsa para subir o suéltalas aquí."}
          </button>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-3 pb-1">
            {shown.map((p) => {
              const isCurrent = current === p.url;
              const used = p.uses.length > 0;
              return (
                <li key={p.url} className="group relative grid content-start gap-1.5">
                  <button
                    type="button"
                    onClick={onPick ? () => onPick(p.url) : undefined}
                    disabled={!onPick}
                    aria-label={onPick ? `Elegir «${p.name}»` : p.name}
                    title={used ? `Se usa en: ${p.uses.join(" · ")}` : "No se usa en ningún sitio"}
                    className={`relative aspect-square overflow-hidden rounded-[10px] bg-crema transition-[box-shadow,scale] duration-200 ${
                      onPick ? "cursor-pointer hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta" : "cursor-default"
                    } ${isCurrent ? "shadow-[0_0_0_3px_var(--color-avellana)]" : fresh.has(p.url) ? "shadow-[0_0_0_2px_var(--color-tinta)]" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- miniatura por el optimizador */}
                    <img src={thumb(p.url)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                    {isCurrent && (
                      <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-avellana px-2 py-0.5 text-[11px] font-medium text-papel">
                        <Check aria-hidden className="size-3" /> Puesta
                      </span>
                    )}
                    {!isCurrent && fresh.has(p.url) && (
                      <span className="absolute left-2 top-2 rounded-full bg-tinta px-2 py-0.5 text-[11px] font-medium text-papel">Nueva</span>
                    )}
                  </button>
                  <p className="truncate text-[12px] font-medium" title={p.name}>
                    {p.name}
                  </p>
                  <p className="truncate text-[11px] text-tinta-suave" title={used ? p.uses.join(" · ") : undefined}>
                    {used ? `En uso · ${p.uses[0]}${p.uses.length > 1 ? ` y ${p.uses.length - 1} más` : ""}` : "Sin usar"}
                  </p>
                  {!used && (
                    <button
                      type="button"
                      onClick={() => setConfirming(p.url)}
                      aria-label={`Borrar «${p.name}»`}
                      className="absolute right-1.5 top-1.5 grid size-8 place-items-center rounded-full bg-papel/90 text-tinta opacity-0 shadow transition-opacity hover:text-[#8f3a2e] focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <Trash2 aria-hidden strokeWidth={1.5} className="size-4" />
                    </button>
                  )}
                  {confirming === p.url && (
                    <div className="absolute inset-x-0 top-0 grid aspect-square place-content-center gap-2 rounded-[10px] bg-tinta/85 p-3 text-center text-papel">
                      <p className="text-[13px] font-medium">¿Borrar esta foto?</p>
                      <div className="flex justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void remove(p.url)}
                          disabled={deleting === p.url}
                          className="flex h-8 items-center gap-1.5 rounded-full bg-[#8f3a2e] px-3 text-[12px] font-medium"
                        >
                          {deleting === p.url && <LoaderCircle aria-hidden className="size-3.5 animate-spin" />}
                          Sí, borrar
                        </button>
                        <button type="button" onClick={() => setConfirming(null)} className="h-8 rounded-full bg-papel px-3 text-[12px] font-medium text-tinta">
                          No
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {dragging && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-[14px] border-2 border-dashed border-tinta bg-papel/85 text-[15px] font-medium">
          Suelta las fotos para subirlas
        </div>
      )}
    </div>
  );
}

/** La galería en una ventana: para elegir una foto. */
export function PhotoLibraryDialog({
  onClose,
  onPick,
  current,
  title = "Galería de fotos",
}: {
  onClose: () => void;
  onPick: (url: string) => void;
  current?: string | null;
  title?: string;
}) {
  // Esc cierra solo la galería (no el panel que la abrió): se coge antes que nadie.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return createPortal(
    <div data-edit-ui data-lenis-prevent className="fixed inset-0 z-[90] grid place-items-center bg-tinta/45 p-3 md:p-8" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal
        aria-label={title}
        className="grid h-[min(88dvh,860px)] w-[min(1040px,100%)] grid-rows-[auto_1fr] overflow-hidden rounded-[18px] bg-papel text-tinta shadow-[0_30px_80px_-30px_rgb(30_22_14/0.6)] animate-[aparece_250ms_ease-out]"
      >
        <header className="flex items-center justify-between gap-4 border-b border-cordel/40 px-5 py-4 md:px-6">
          <h2 className="text-[18px] font-medium">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar la galería" className="-mr-2 grid size-10 place-items-center rounded-full transition-colors hover:bg-crema">
            <X aria-hidden strokeWidth={1.25} className="size-5" />
          </button>
        </header>
        <div className="grid min-h-0 px-5 pb-5 pt-4 md:px-6">
          <PhotoLibrary
            current={current}
            autoFocusSearch
            onPick={(url) => {
              onPick(url);
              onClose();
            }}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

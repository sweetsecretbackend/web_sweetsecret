"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, X } from "lucide-react";
import { thumb } from "@/lib/upload-photo";
import { PhotoLibraryDialog } from "@/components/fotos/PhotoLibrary";
import { buttonClass, inputClass } from "./ui";

// Lista de nombres editable (variantes de un producto, opciones de un
// componente): se escribe encima, se ordena con las flechas, se quita con la
// cruz y se añade escribiendo abajo y pulsando Intro. Con `photos`, cada fila
// lleva además su foto (las opciones de las cajas: el cliente ve qué elige).

export interface Row {
  /** Clave estable en pantalla (las nuevas aún no tienen id). */
  key: string;
  id?: string;
  name: string;
  imageUrl?: string | null;
}

export const newRow = (name: string): Row => ({ key: crypto.randomUUID(), name });

export function NameList({
  items,
  onChange,
  addPlaceholder,
  emptyText,
  itemLabel,
  photos,
}: {
  items: Row[];
  onChange: (items: Row[]) => void;
  addPlaceholder: string;
  emptyText?: string;
  /** Para los lectores de pantalla: «variante», «opción»… */
  itemLabel: string;
  /** Una foto por fila (se elige de la galería). */
  photos?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const addInput = useRef<HTMLInputElement>(null);

  const add = () => {
    const name = draft.replace(/\s+/g, " ").trim();
    if (!name) return;
    onChange([...items, newRow(name)]);
    setDraft("");
    addInput.current?.focus();
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <div className="grid gap-2">
      {items.length === 0 && emptyText && <p className="text-[13px] text-tinta-suave">{emptyText}</p>}
      {items.length > 0 && (
        <ol className="grid gap-1.5">
          {items.map((item, i) => (
            <li key={item.key} className="flex items-center gap-1.5">
              <span className="cifra w-6 shrink-0 text-right text-[12px] text-tinta-suave">{i + 1}</span>
              {photos && (
                <RowPhoto
                  url={item.imageUrl ?? null}
                  label={item.name}
                  onChange={(url) => onChange(items.map((r) => (r.key === item.key ? { ...r, imageUrl: url } : r)))}
                />
              )}
              <input
                value={item.name}
                aria-label={`Nombre de la ${itemLabel} ${i + 1}`}
                onChange={(e) => onChange(items.map((r) => (r.key === item.key ? { ...r, name: e.target.value } : r)))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addInput.current?.focus();
                  }
                }}
                className={`${inputClass} h-10 flex-1`}
              />
              <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => move(i, -1)} className={`${buttonClass.ghost} size-9 px-0`}>
                <ArrowUp aria-hidden className="size-4" />
              </button>
              <button type="button" aria-label="Bajar" disabled={i === items.length - 1} onClick={() => move(i, 1)} className={`${buttonClass.ghost} size-9 px-0`}>
                <ArrowDown aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Quitar «${item.name}»`}
                onClick={() => onChange(items.filter((r) => r.key !== item.key))}
                className={`${buttonClass.ghost} size-9 px-0 hover:text-[#8f3a2e]`}
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ol>
      )}
      <div className="flex items-center gap-1.5">
        <span className="w-6 shrink-0" />
        <input
          ref={addInput}
          value={draft}
          placeholder={addPlaceholder}
          aria-label={addPlaceholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          className={`${inputClass} h-10 flex-1 border-dashed`}
        />
        <button type="button" onClick={add} disabled={!draft.trim()} className={`${buttonClass.secondary} h-10 px-4 text-[13px]`}>
          <Plus aria-hidden className="size-4" />
          Añadir
        </button>
      </div>
    </div>
  );
}

/** Miniatura de la foto de una fila: se pulsa para elegirla en la galería
 *  (donde también se suben); la cruz la quita. */
function RowPhoto({ url, label, onChange }: { url: string | null; label: string; onChange: (url: string | null) => void }) {
  const [gallery, setGallery] = useState(false);
  return (
    <span className="relative shrink-0">
      <button
        type="button"
        onClick={() => setGallery(true)}
        aria-label={url ? `Cambiar la foto de «${label}»` : `Añadir una foto a «${label}»`}
        title={url ? "Cambiar la foto" : "Añadir foto"}
        className={`relative grid size-10 place-items-center overflow-hidden rounded-[8px] border bg-crema text-tinta-suave transition-colors hover:border-tinta hover:text-tinta ${
          url ? "border-cordel/50" : "border-dashed border-cordel"
        }`}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura por el optimizador
          <img src={thumb(url)} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <ImagePlus aria-hidden strokeWidth={1.5} className="size-4" />
        )}
      </button>
      {url && (
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label={`Quitar la foto de «${label}»`}
          className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-tinta text-papel shadow"
        >
          <X aria-hidden className="size-3" />
        </button>
      )}
      {gallery && <PhotoLibraryDialog title={`Foto de «${label}»`} current={url} onClose={() => setGallery(false)} onPick={onChange} />}
    </span>
  );
}

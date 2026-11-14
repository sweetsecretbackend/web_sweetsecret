"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2, Upload } from "lucide-react";
import { discardUpload } from "@/lib/site-image-actions";
import { UnreachablePhotoError, uploadPhoto, viaServer } from "@/lib/upload-photo";
import { buttonClass } from "./ui";

// Foto de un producto o una caja: se ve entera, se cambia pulsando o
// soltándola encima y se quita. La subida va a R2 al momento, pero solo
// cuenta al guardar el formulario: si se sube otra o se sale sin guardar, la
// que no llegó a guardarse se borra.
export function PhotoField({
  value,
  onChange,
  folder,
  isSaved,
  aspect = "4 / 5",
  error,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder: "productos" | "cajas";
  /** ¿Esta dirección es la que está guardada? (las demás son subidas pendientes). */
  isSaved: (url: string) => boolean;
  aspect?: string;
  error?: string | null;
}) {
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // Al salir sin guardar, la subida pendiente se borra.
  const latest = useRef({ value, isSaved });
  useEffect(() => {
    latest.current = { value, isSaved };
  });
  useEffect(
    () => () => {
      const { value: url, isSaved: saved } = latest.current;
      if (url && !saved(url)) void discardUpload(url);
    },
    [],
  );

  const replace = (next: string | null) => {
    if (value && !isSaved(value)) void discardUpload(value);
    onChange(next);
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setProblem(null);
    setUploading(true);
    try {
      replace(await uploadPhoto(file, { folder }));
    } catch (err) {
      if (err instanceof UnreachablePhotoError) void discardUpload(err.url);
      setProblem(err instanceof Error ? err.message : "No se pudo subir la foto.");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="grid gap-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload(e.dataTransfer.files[0]);
        }}
        disabled={uploading}
        aria-label={value ? "Cambiar la foto" : "Subir una foto"}
        style={{ aspectRatio: aspect }}
        className={`group relative grid w-full place-items-center overflow-hidden rounded-[12px] border bg-crema transition-colors ${
          dragging ? "border-tinta border-solid" : error ? "border-[#a8473a]" : "border-dashed border-cordel"
        }`}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- vista previa, por el optimizador (viaServer) */}
            <img src={viaServer(value)} alt="" className="absolute inset-0 size-full object-cover" />
            <span className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-papel/90 py-2 text-[13px] font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <ImagePlus aria-hidden className="size-4" /> Cambiar foto
            </span>
          </>
        ) : (
          <span className="grid justify-items-center gap-2 px-6 text-center text-[13px] text-tinta-suave">
            <ImagePlus aria-hidden strokeWidth={1.25} className="size-8" />
            Pulsa para subir una foto
            <br />o suéltala aquí
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 grid place-items-center bg-papel/80 text-[14px]">
            <span className="flex items-center gap-2">
              <LoaderCircle aria-hidden className="size-4 animate-spin" /> Subiendo…
            </span>
          </span>
        )}
      </button>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={uploading} className={`${buttonClass.secondary} h-9 px-4 text-[13px]`}>
          <Upload aria-hidden className="size-4" />
          {value ? "Subir otra" : "Subir foto"}
        </button>
        {value && (
          <button type="button" onClick={() => replace(null)} disabled={uploading} className={buttonClass.ghost}>
            <Trash2 aria-hidden className="size-4" />
            Quitar
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(e.target.files?.[0])}
      />
      {(problem || error) && (
        <p role="alert" className="rounded-[10px] bg-delicias/35 px-3 py-2 text-[13px] text-[#7a3326]">
          {problem ?? error}
        </p>
      )}
      <p className="text-[12px] leading-relaxed text-tinta-suave">JPG, PNG o WebP. Se reduce sola antes de subirla.</p>
    </div>
  );
}

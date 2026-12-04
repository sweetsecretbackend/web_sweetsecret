"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Check, Feather, ImagePlus, LoaderCircle, QrCode, Trash2 } from "lucide-react";
import { formatEuros } from "@/lib/format";
import { DEDICATION_MAX, PHOTO_RULES, photoQuality, type GiftExtra, type PhotoQuality } from "@/lib/gift";

// Los extras opcionales de un regalo (dedicatoria, foto impresa, QR): en
// «Crea tu regalo» y en las cajas personalizables. Cada uno se marca y se
// despliega; la foto se sube al almacén privado (exige cuenta) y se comprueba
// que tenga tamaño para imprimirse.

export type UploadedPhoto = { id: string; width: number; height: number; quality: PhotoQuality | null; name: string; preview?: string };

export interface Personalization {
  dedicationOn: boolean;
  dedication: string;
  photoOn: boolean;
  photo: UploadedPhoto | null;
}

/** Lo que suman los extras marcados (y con contenido). */
export function personalizationTotal(extras: GiftExtra[], v: Personalization) {
  const ded = extras.find((e) => e.key === "dedicatoria");
  const foto = extras.find((e) => e.key === "foto");
  const withDedication = v.dedicationOn && !!v.dedication.trim() && !!ded?.enabled;
  const withPhoto = v.photoOn && !!v.photo && !!foto?.enabled;
  return {
    withDedication,
    withPhoto,
    price: (withDedication ? ded!.price : 0) + (withPhoto ? foto!.price : 0),
  };
}

export function PersonalizeOptions({
  extras,
  value: state,
  signedIn,
  next,
  onChange,
  itemAttr,
}: {
  extras: GiftExtra[];
  value: Personalization;
  signedIn: boolean;
  /** A dónde volver tras entrar en la cuenta (para subir la foto). */
  next: string;
  onChange: (patch: Partial<Personalization>) => void;
  /** Atributo de cada opción (para las animaciones de quien lo usa). */
  itemAttr?: string;
}) {
  const price = (e: GiftExtra) => (e.price ? `+ ${formatEuros(e.price)}` : "Sin coste");
  return (
    <div className="grid gap-3">
      {extras.map((e) => {
        const Icon = e.key === "dedicatoria" ? Feather : e.key === "foto" ? ImagePlus : QrCode;
        const on = e.key === "dedicatoria" ? state.dedicationOn : e.key === "foto" ? state.photoOn : false;
        const toggle = () => {
          if (!e.enabled) return;
          if (e.key === "dedicatoria") onChange({ dedicationOn: !on });
          if (e.key === "foto") onChange({ photoOn: !on });
        };
        return (
          <div key={e.key} {...(itemAttr ? { [itemAttr]: "" } : {})} className={`rounded-[14px] border bg-white transition-[border-color,box-shadow] duration-300 ${on ? "border-tinta shadow-[inset_0_0_0_1px_var(--color-tinta)]" : "border-tinta/12"} ${e.enabled ? "" : "opacity-60"}`}>
            <button type="button" role="checkbox" aria-checked={on} disabled={!e.enabled} onClick={toggle} className="grid w-full grid-cols-[auto_auto_1fr_auto] items-center gap-3.5 px-4 py-4 text-left md:px-5">
              <span aria-hidden className={`grid size-5 place-items-center rounded-[5px] border transition-colors ${on ? "border-tinta bg-tinta text-papel" : "border-tinta/40"}`}>
                {on && <Check strokeWidth={2.5} className="size-3.5" />}
              </span>
              <Icon aria-hidden strokeWidth={1.4} className="size-5 text-tinta-suave" />
              <span>
                <span className="block font-medium">{e.name}</span>
                <span className="block text-[13.5px] leading-snug text-tinta-suave">{e.enabled ? e.description : "Próximamente"}</span>
              </span>
              <span className="cifra text-[14px]">{e.enabled ? price(e) : ""}</span>
            </button>
            <div className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-salida)] ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                {e.key === "dedicatoria" && (
                  <div className="px-4 pb-4 md:px-5">
                    <textarea
                      value={state.dedication}
                      onChange={(ev) => onChange({ dedication: ev.target.value.slice(0, DEDICATION_MAX) })}
                      maxLength={DEDICATION_MAX}
                      rows={3}
                      tabIndex={on ? 0 : -1}
                      aria-label="Texto de la dedicatoria"
                      placeholder="Feliz cumpleaños, Ana. Para que te cuides un poquito más."
                      className="w-full resize-none rounded-[10px] border border-tinta/20 bg-papel px-3.5 py-3 text-[15px] leading-relaxed placeholder:text-tinta-suave/60 focus:border-tinta focus-visible:outline-none"
                    />
                    <p className="cifra mt-1 text-right text-[12px] text-tinta-suave">
                      {state.dedication.length}/{DEDICATION_MAX}
                    </p>
                  </div>
                )}
                {e.key === "foto" && (
                  <div className="px-4 pb-4 md:px-5">
                    <PhotoUpload signedIn={signedIn} next={next} photo={state.photo} onChange={(photo) => onChange({ photo })} active={on} />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const QUALITY_TEXT: Record<PhotoQuality, string> = {
  buena: "Buena calidad para imprimir.",
  justa: "Se imprimirá bien, aunque no perfecta. Si tienes el original, mejor.",
  rechazada: "",
};

function PhotoUpload({
  signedIn,
  next,
  photo,
  onChange,
  active,
}: {
  signedIn: boolean;
  next: string;
  photo: UploadedPhoto | null;
  onChange: (p: UploadedPhoto | null) => void;
  active: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (!signedIn) {
    return (
      <p className="rounded-[10px] bg-crema px-3.5 py-3 text-[14px]">
        Para subir tu foto,{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} tabIndex={active ? 0 : -1} className="font-medium underline underline-offset-[3px]">
          entra en tu cuenta
        </Link>{" "}
        o{" "}
        <Link href={`/signup?next=${encodeURIComponent(next)}`} tabIndex={active ? 0 : -1} className="font-medium underline underline-offset-[3px]">
          créala
        </Link>
        . Tu regalo se queda como está.
      </p>
    );
  }

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setProblem(null);
    if (file.size > PHOTO_RULES.maxBytes) return setProblem("La foto pesa más de 20 MB. Prueba con otra.");
    // Medidas en el navegador (HEIC solo lo lee Safari; si no, las mide el servidor).
    let width = 0;
    let height = 0;
    let preview: string | undefined;
    try {
      const bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      bitmap.close();
      preview = URL.createObjectURL(file);
    } catch {}
    if (width && photoQuality(width, height) === "rechazada") {
      return setProblem(`Esta foto es demasiado pequeña para imprimirla bien (${width}×${height} px). Prueba con el original de tu móvil, no con una captura ni una foto reenviada.`);
    }
    const body = new FormData();
    body.set("foto", file);
    body.set("width", String(width));
    body.set("height", String(height));
    setProgress(0);
    const result = await new Promise<{ ok: boolean; id?: string; width?: number; height?: number; quality?: PhotoQuality | null; error?: string }>((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/regalo/foto");
      xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(e.loaded / e.total);
      xhr.onload = () => {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          resolve({ ok: false, error: "No se ha podido subir la foto. Inténtalo de nuevo." });
        }
      };
      xhr.onerror = () => resolve({ ok: false, error: "Sin conexión. Inténtalo de nuevo." });
      xhr.send(body);
    });
    setProgress(null);
    if (!result.ok || !result.id) {
      if (preview) URL.revokeObjectURL(preview);
      return setProblem(result.error ?? "No se ha podido subir la foto.");
    }
    onChange({ id: result.id, width: result.width ?? width, height: result.height ?? height, quality: result.quality ?? null, name: file.name, preview });
  };

  return (
    <div className="grid gap-3">
      {photo ? (
        <div className="grid grid-cols-[84px_1fr] items-center gap-4 rounded-[12px] bg-crema p-3">
          <span className="relative grid aspect-square place-items-center overflow-hidden rounded-[6px] bg-white">
            {photo.preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:), no pasa por el optimizador
              <img src={photo.preview} alt="Tu foto" className="absolute inset-0 size-full object-cover" />
            ) : (
              <ImagePlus aria-hidden strokeWidth={1.2} className="size-6 text-cordel" />
            )}
          </span>
          <div className="grid gap-1 text-[14px]">
            <p className="flex items-center gap-1.5 font-medium">
              <Check aria-hidden strokeWidth={2} className="size-4" /> Foto subida
            </p>
            {photo.quality && <p className="text-[13px] text-tinta-suave">{QUALITY_TEXT[photo.quality]}</p>}
            <div className="flex flex-wrap gap-3 pt-1 text-[13px]">
              <button type="button" tabIndex={active ? 0 : -1} onClick={() => input.current?.click()} className="underline underline-offset-[3px]">
                Cambiar
              </button>
              <button type="button" tabIndex={active ? 0 : -1} onClick={() => onChange(null)} className="flex items-center gap-1 text-tinta-suave underline underline-offset-[3px]">
                <Trash2 aria-hidden className="size-3.5" /> Quitar
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          tabIndex={active ? 0 : -1}
          onClick={() => input.current?.click()}
          disabled={progress !== null}
          className="grid place-items-center gap-1.5 rounded-[12px] border border-dashed border-cordel bg-papel px-4 py-6 text-center text-[14px] transition-colors hover:border-tinta"
        >
          {progress !== null ? (
            <>
              <span className="flex items-center gap-2">
                <LoaderCircle aria-hidden className="size-4 animate-spin" /> Subiendo… {Math.round(progress * 100)} %
              </span>
              <span className="h-1 w-40 overflow-hidden rounded-full bg-tinta/10">
                <span className="block h-full origin-left bg-avellana transition-[scale]" style={{ scale: `${progress} 1` }} />
              </span>
            </>
          ) : (
            <>
              <ImagePlus aria-hidden strokeWidth={1.3} className="size-6" />
              <span className="font-medium">Sube tu foto</span>
              <span className="text-[12.5px] text-tinta-suave">El original de tu móvil, en JPG, PNG o HEIC (hasta 20 MB).</span>
            </>
          )}
        </button>
      )}
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => void upload(e.target.files?.[0]).finally(() => (e.target.value = ""))} />
      {problem && (
        <p role="alert" className="rounded-[10px] bg-delicias/45 px-3.5 py-2.5 text-[13.5px] text-[#6e2f26]">
          {problem}
        </p>
      )}
    </div>
  );
}


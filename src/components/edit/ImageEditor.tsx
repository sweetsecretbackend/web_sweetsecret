"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { ImagePlus, Images, LoaderCircle, Trash2, Upload, X } from "lucide-react";
import { SITE_IMAGE_SLOTS, ZOOM_MAX, ZOOM_MIN, type SiteImageKey } from "@/lib/catalog";
import type { SiteImageData } from "@/lib/site-images";
import { discardUpload, removeSiteImage, saveSiteImage } from "@/lib/site-image-actions";
import { UnreachablePhotoError, uploadPhoto, viaServer } from "@/lib/upload-photo";
import { useSiteContent } from "./SiteContent";
import { PhotoLibraryDialog } from "@/components/fotos/PhotoLibrary";

// Fotos en el modo edición. Dos piezas:
//  - Capa de botones: encima de cada foto visible (marcas data-img-slot que
//    deja <SiteImg>), un botón para cambiarla. Va en una capa fija aparte,
//    colocada con la posición real de cada foto, para quedar siempre por
//    encima de degradados y textos.
//  - Panel lateral: la foto entera (se pulsa donde está lo importante para
//    fijar el punto focal), zoom, descripción, subir otra, elegirla de la
//    galería o quitarla. Todo se ve al momento en la página; se guarda al
//    pulsar «Guardar». Las fotos subidas se quedan en la galería aunque no se
//    guarden (solo se borra una subida rota).

interface Spot {
  key: SiteImageKey;
  top: number;
  left: number;
  width: number;
  height: number;
}

export function ImageEditor() {
  const { editing, imageSlot } = useSiteContent();
  if (!editing) return null;
  return (
    <>
      <SlotButtons />
      {imageSlot && <ImagePanel key={imageSlot} slot={imageSlot} />}
    </>
  );
}

/** Lo que se ve de verdad de un elemento: su caja recortada por los
 *  antepasados que esconden lo que se sale (fotos con parallax o zoom, que
 *  son más grandes que su marco). */
function visibleRect(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  let top = r.top, left = r.left, right = r.right, bottom = r.bottom;
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.overflowX === "visible" && style.overflowY === "visible") continue;
    const c = node.getBoundingClientRect();
    top = Math.max(top, c.top);
    left = Math.max(left, c.left);
    right = Math.min(right, c.right);
    bottom = Math.min(bottom, c.bottom);
  }
  return { top, left, width: right - left, height: bottom - top, bottom };
}

/** Nombre corto de la posición (lo que va tras «·» en la etiqueta). */
const shortLabel = (key: SiteImageKey) => {
  const label: string = SITE_IMAGE_SLOTS[key].label;
  return label.includes("·") ? label.split("·").slice(1).join("·").trim() : label;
};

/** La foto (la más pequeña, si se solapan: el logo sobre la portada) que
 *  queda bajo un punto de la pantalla. */
function spotAt(spots: Spot[], x: number, y: number) {
  return spots
    .filter((s) => x >= s.left && x <= s.left + s.width && y >= s.top && y <= s.top + s.height)
    .sort((a, b) => a.width * a.height - b.width * b.height)[0];
}

function SlotButtons() {
  const { images, imageSlot, openImage } = useSiteContent();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [hovered, setHovered] = useState<SiteImageKey | null>(null);
  const spotsRef = useRef<Spot[]>([]);

  // Igual que los textos: pulsar la foto (no solo su botón) la abre para
  // cambiarla, aunque esté dentro de un enlace. Los textos, botones y campos
  // que haya encima siguen a lo suyo. Al pasar por encima, se resalta.
  useEffect(() => {
    const target = (e: MouseEvent) => {
      const el = e.target as Element;
      if (el.closest?.("[data-txt], [data-edit-ui]")) return null;
      const spot = spotAt(spotsRef.current, e.clientX, e.clientY);
      if (!spot) return null;
      const control = el.closest?.("button, input, textarea, select, label, a");
      // Un enlace que envuelve la foto cuenta como la foto (las de «Qué encontrarás»).
      if (control && !(control.tagName === "A" && control.querySelector(`[data-img-slot="${spot.key}"]`))) return null;
      return spot;
    };
    const onClick = (e: MouseEvent) => {
      const spot = target(e);
      if (!spot) return;
      e.preventDefault();
      e.stopPropagation();
      openImage(spot.key);
    };
    const onMove = (e: MouseEvent) => setHovered(target(e)?.key ?? null);
    document.addEventListener("click", onClick, true);
    document.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("mousemove", onMove);
    };
  }, [openImage]);

  // Cursor de «pulsar» sobre la foto resaltada.
  useEffect(() => {
    document.documentElement.classList.toggle("ss-sobre-foto", !!hovered);
  }, [hovered]);

  // Sigue la posición de cada foto en cada fotograma (hay scroll suave,
  // parallax y fotos que se mueven): pocas fotos, y solo se vuelve a pintar
  // si algo cambia.
  useEffect(() => {
    let frame = 0;
    let last = "";
    const tick = () => {
      const seen = new Set<string>();
      const next: Spot[] = [];
      document.querySelectorAll<HTMLElement>("[data-img-slot]").forEach((el) => {
        const key = el.dataset.imgSlot as SiteImageKey;
        if (seen.has(key)) return;
        const r = visibleRect(el);
        if (r.width < 24 || r.height < 16 || r.bottom < 0 || r.top > innerHeight) return;
        seen.add(key);
        next.push({ key, top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height) });
      });
      const sig = JSON.stringify(next);
      if (sig !== last) {
        last = sig;
        spotsRef.current = next;
        setSpots(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[55]">
      {/* Primero todos los contornos y después los botones, para que ningún
          contorno pase por encima de un botón. */}
      {spots.map((s) => (
        <div
          key={`marco-${s.key}`}
          className={`absolute rounded-[6px] border-2 transition-colors ${
            imageSlot === s.key
              ? "border-avellana"
              : hovered === s.key
                ? "border-solid border-papel bg-papel/10 mix-blend-difference"
                : "border-dashed border-papel/80 mix-blend-difference"
          }`}
          style={{ top: s.top, left: s.left, width: s.width, height: s.height }}
        />
      ))}
      {spots.map((s) => {
        const small = s.height < 80;
        const active = imageSlot === s.key;
        // El botón, dentro de la foto (arriba a la izquierda) y fuera de la
        // cabecera; en las fotos pequeñas (el logo), justo debajo.
        const top = small ? s.top + s.height + 8 : Math.min(Math.max(s.top + 14, 92), s.top + s.height - 52);
        const left = Math.min(Math.max(s.left + (small ? 0 : 14), 8), innerWidth - 240);
        return (
          <button
            key={s.key}
            type="button"
            data-edit-ui
            onClick={() => openImage(s.key)}
            className={`pointer-events-auto absolute flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[12px] font-medium shadow-[0_8px_24px_-8px_rgb(30_22_14/0.55)] transition-[scale,background-color] duration-200 hover:scale-[1.04] active:scale-[0.97] ${
              active ? "bg-avellana text-papel" : "bg-papel text-tinta"
            }`}
            style={{ top, left }}
          >
            <ImagePlus aria-hidden strokeWidth={1.5} className="size-4" />
            {images[s.key] ? "Cambiar foto" : "Añadir foto"}{" "}
            <span className="font-normal opacity-65">· {shortLabel(s.key)}</span>
          </button>
        );
      })}
    </div>,
    document.body,
  );
}

type Size = { w: number; h: number };

/** Tamaño del marco de la foto en la página tal como se ve ahora (su marca);
 *  si no está, la proporción declarada de la posición. */
function measureFrame(slot: SiteImageKey): Size {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-img-slot="${slot}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return { w: r.width, h: r.height };
  }
  const [w, h] = SITE_IMAGE_SLOTS[slot].aspect.split("/").map(Number);
  return { w, h };
}

/** Parte de la foto (en fracciones de su ancho y alto) que se ve en el marco,
 *  con el mismo cálculo que <SiteImg>: cubre el marco, el punto focal queda
 *  en el mismo sitio relativo del marco y el zoom escala alrededor de él.
 *  Con zoom < 1 el recuadro es más grande que la foto (sobra marco). */
function visibleCrop(photo: Size, frame: Size, focalX: number, focalY: number, zoom: number) {
  const cover = Math.max(frame.w / photo.w, frame.h / photo.h);
  const w = frame.w / (cover * photo.w * zoom);
  const h = frame.h / (cover * photo.h * zoom);
  return { left: (focalX / 100) * (1 - w), top: (focalY / 100) * (1 - h), w, h };
}

function ImagePanel({ slot }: { slot: SiteImageKey }) {
  const { images, setImage, openImage, setStatus } = useSiteContent();
  const meta = SITE_IMAGE_SLOTS[slot];
  const isLogo = slot.startsWith("logo");
  // Lo guardado al abrir: «Cancelar» vuelve aquí.
  const [original] = useState<SiteImageData | null>(() => images[slot] ?? null);
  const [draft, setDraft] = useState<SiteImageData | null>(original);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Subida que R2 no sirve: se enlaza en el aviso para probarla y se borra al
  // cerrar el panel.
  const [unreachable, setUnreachable] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [gallery, setGallery] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(original);
  // Para dibujar en la vista previa lo que se ve: tamaño real de la foto y
  // del marco en la página (cambia si se redimensiona la ventana).
  const [photo, setPhoto] = useState<Size | null>(null);
  const [frame, setFrame] = useState<Size>(() => measureFrame(slot));
  useEffect(() => {
    const onResize = () => setFrame(measureFrame(slot));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [slot]);
  const crop = draft && photo && !isLogo ? visibleCrop(photo, frame, draft.focalX, draft.focalY, draft.zoom) : null;
  // Alejada, el recuadro se sale de la foto: se encoge todo para que quepa.
  const fit = crop
    ? Math.min(
        1,
        0.5 / Math.max(Math.abs(crop.left - 0.5), Math.abs(crop.left + crop.w - 0.5), 0.5),
        0.5 / Math.max(Math.abs(crop.top - 0.5), Math.abs(crop.top + crop.h - 0.5), 0.5),
      )
    : 1;

  const update = (next: SiteImageData | null) => {
    setDraft(next);
    setImage(slot, next); // se ve al momento en la página
  };

  const close = (keep: boolean) => {
    if (unreachable) void discardUpload(unreachable);
    if (!keep) setImage(slot, undefined);
    openImage(null);
  };

  // Una foto nueva (subida o de la galería): centrada y sin zoom.
  const putPhoto = (url: string) => update({ url, alt: draft?.alt ?? "", focalX: 50, focalY: 50, zoom: 1 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving && !uploading && !gallery) close(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Eso no es una foto.");
      return;
    }
    setError(null);
    if (unreachable) void discardUpload(unreachable);
    setUnreachable(null);
    setUploading(true);
    try {
      let url: string;
      try {
        url = await uploadPhoto(file, { folder: "sitio", maxSide: isLogo ? 1200 : 2400 });
      } catch (err) {
        // Subida que R2 no sirve: se enlaza en el aviso para probarla.
        if (err instanceof UnreachablePhotoError) setUnreachable(err.url);
        throw err;
      }
      putPhoto(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir la foto.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  // Punto focal: donde se pulsa (o se arrastra) sobre la foto entera.
  const setFocal = (e: React.PointerEvent) => {
    if (!draft || isLogo) return;
    const r = preview.current!.getBoundingClientRect();
    const x = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    const y = Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
    update({ ...draft, focalX: x, focalY: y });
  };

  const save = () =>
    startSaving(async () => {
      setStatus({ kind: "saving", label: meta.label });
      const result = draft ? await saveSiteImage(slot, draft) : await removeSiteImage(slot);
      if (result.ok) {
        setStatus({ kind: "saved", label: meta.label });
        openImage(null);
      } else {
        setError(result.error);
        setStatus({ kind: "error", label: meta.label, error: result.error });
      }
    });

  return createPortal(
    <aside
      role="dialog"
      aria-label={`Foto: ${meta.label}`}
      data-lenis-prevent
      data-edit-ui
      className="fixed inset-y-0 right-0 z-[70] grid w-[min(440px,100vw)] grid-rows-[auto_1fr_auto] bg-papel text-tinta shadow-[-24px_0_60px_-30px_rgb(30_22_14/0.5)] animate-[panel_500ms_var(--ease-salida)]"
    >
      <header className="flex items-start justify-between gap-4 border-b border-cordel/40 px-6 pb-5 pt-6">
        <div className="grid gap-1">
          <p className="rotulo text-[11px] text-tinta-suave">{isLogo ? "Logo" : "Foto"}</p>
          <h2 className="text-[19px] font-medium leading-snug">{meta.label}</h2>
          <p className="text-[12px] text-tinta-suave">
            {isLogo ? "PNG o WebP con fondo transparente, si puede ser." : `Se ve recortada, más o menos en proporción ${meta.aspect.replace(/ /g, "")}.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => close(false)}
          aria-label="Cerrar sin guardar"
          className="-mr-2 grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-crema"
        >
          <X aria-hidden strokeWidth={1.25} className="size-5" />
        </button>
      </header>

      {/* Filas a su tamaño entero: si no cabe, se desplaza (sin auto-rows-max,
          la vista previa, que recorta lo que se sale, se aplastaba). */}
      <div className="grid auto-rows-max content-start gap-6 overflow-y-auto overscroll-contain px-6 py-6">
        {/* La foto entera, para elegir el punto focal (o soltar una nueva). */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void upload(e.dataTransfer.files[0]);
          }}
          className={`relative grid min-h-48 place-items-center overflow-hidden rounded-[12px] ${isLogo ? "bg-[repeating-conic-gradient(#efe7da_0_25%,#fbf7f0_0_50%)] bg-[length:16px_16px] p-6" : "bg-crema"}`}
        >
          {draft ? (
            <div
              ref={preview}
              onPointerDown={(e) => {
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                setFocal(e);
              }}
              onPointerMove={(e) => e.buttons === 1 && setFocal(e)}
              style={fit < 1 ? { scale: fit } : undefined}
              className={`relative inline-block touch-none select-none ${isLogo ? "" : "cursor-crosshair"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- vista previa del editor, sin optimizar a propósito */}
              <img
                src={viaServer(draft.url)}
                alt=""
                draggable={false}
                onLoad={(e) => setPhoto({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                className="block max-h-[42vh] w-auto max-w-full"
              />
              {/* Lo que se ve en la página: lo de fuera, oscurecido. */}
              {crop && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute rounded-[2px] outline-2 outline-white shadow-[0_0_0_9999px_rgb(30_22_14/0.5)] transition-[left,top,width,height] duration-150"
                  style={{
                    left: `${crop.left * 100}%`,
                    top: `${crop.top * 100}%`,
                    width: `${crop.w * 100}%`,
                    height: `${crop.h * 100}%`,
                  }}
                />
              )}
              {!isLogo && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_2px_10px_rgb(0_0_0/0.35)]"
                  style={{ left: `${draft.focalX}%`, top: `${draft.focalY}%` }}
                >
                  <span className="absolute inset-0 m-auto size-1.5 rounded-full bg-white" />
                </span>
              )}
            </div>
          ) : (
            <p className="px-6 py-10 text-center text-[14px] text-tinta-suave">Sin foto. Sube una o arrástrala aquí.</p>
          )}
          {uploading && (
            <div className="absolute inset-0 grid place-items-center bg-papel/75 text-[14px]">
              <span className="flex items-center gap-2">
                <LoaderCircle aria-hidden className="size-4 animate-spin" /> Subiendo…
              </span>
            </div>
          )}
        </div>
        {draft && !isLogo && (
          <p className="-mt-3 text-[12px] text-tinta-suave">
            El recuadro es lo que se ve ahora en la página. Pulsa en lo importante de la foto para llevarlo hacia allí. Si la foto
            ya llena todo el ancho (o todo el alto) del marco, en esa dirección no hay nada que mover: acércala con el zoom.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading || saving}
            className="flex h-10 items-center gap-2 rounded-full bg-tinta px-5 text-[12px] font-medium uppercase tracking-[0.06em] text-papel transition-[scale,opacity] hover:scale-[1.03] disabled:opacity-50"
          >
            <Upload aria-hidden strokeWidth={1.5} className="size-4" />
            {draft ? "Subir otra" : "Subir foto"}
          </button>
          <button
            type="button"
            onClick={() => setGallery(true)}
            disabled={uploading || saving}
            className="flex h-10 items-center gap-2 rounded-full border border-cordel/70 px-5 text-[12px] font-medium uppercase tracking-[0.06em] transition-colors hover:border-tinta disabled:opacity-50"
          >
            <Images aria-hidden strokeWidth={1.5} className="size-4" />
            Galería
          </button>
          {draft && (
            <button
              type="button"
              onClick={() => update(null)}
              disabled={uploading || saving}
              className="flex h-10 items-center gap-2 rounded-full border border-cordel/70 px-5 text-[12px] font-medium uppercase tracking-[0.06em] transition-colors hover:border-tinta disabled:opacity-50"
            >
              <Trash2 aria-hidden strokeWidth={1.5} className="size-4" />
              Quitar
            </button>
          )}
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => void upload(e.target.files?.[0])}
          />
        </div>

        {draft && !isLogo && (
          <label className="grid gap-2">
            <span className="flex items-center justify-between">
              <span className="rotulo text-[11px] text-tinta-suave">Zoom</span>
              <span className="cifra text-[12px] text-tinta-suave">{draft.zoom.toFixed(2)}×</span>
            </span>
            <input
              type="range"
              min={ZOOM_MIN}
              max={ZOOM_MAX}
              step={0.01}
              value={draft.zoom}
              list="zoom-marcas"
              onChange={(e) => {
                const v = Number(e.target.value);
                // Se pega a 1× (la foto justo llena el marco).
                update({ ...draft, zoom: Math.abs(v - 1) < 0.04 ? 1 : v });
              }}
              className="w-full accent-[var(--color-avellana)]"
            />
            <datalist id="zoom-marcas">
              <option value={1} />
            </datalist>
            <span className="text-[12px] text-tinta-suave">
              Por debajo de 1× se aleja: se ve la foto entera y lo que sobra del marco se rellena con la misma foto desenfocada.
            </span>
          </label>
        )}

        {draft && (
          <label className="grid gap-2">
            <span className="rotulo text-[11px] text-tinta-suave">Descripción de la foto</span>
            <input
              type="text"
              value={draft.alt}
              maxLength={200}
              onChange={(e) => update({ ...draft, alt: e.target.value })}
              placeholder="Qué se ve: «Caja de regalo con vela y bombones»"
              className="h-11 rounded-[12px] border border-cordel/70 bg-white px-4 text-[15px] focus:border-tinta focus-visible:outline-none"
            />
            <span className="text-[12px] text-tinta-suave">La leen los lectores de pantalla y Google. No se ve en la web.</span>
          </label>
        )}

        {error && (
          <div role="alert" className="grid gap-2 rounded-[12px] bg-delicias/40 px-4 py-3 text-[14px] text-[#6e2f26]">
            <p>{error}</p>
            {unreachable && (
              <p className="text-[13px]">
                Prueba a abrirla:{" "}
                <a href={unreachable} target="_blank" rel="noopener noreferrer" className="break-all underline underline-offset-2">
                  {unreachable}
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      <footer className="flex gap-2 border-t border-cordel/40 px-6 py-4">
        <button
          type="button"
          onClick={() => close(false)}
          disabled={saving}
          className="h-12 flex-1 rounded-full border border-cordel/70 text-[12px] font-medium uppercase tracking-[0.06em] transition-colors hover:border-tinta disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={save}
          disabled={!dirty || saving || uploading}
          className="flex h-12 flex-[1.4] items-center justify-center gap-2 rounded-full bg-avellana text-[12px] font-medium uppercase tracking-[0.06em] text-papel transition-[background-color,opacity] hover:bg-avellana-oscuro disabled:opacity-45"
        >
          {saving && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </footer>
      {gallery && <PhotoLibraryDialog title={`Galería · ${meta.label}`} current={draft?.url} onClose={() => setGallery(false)} onPick={putPhoto} />}
    </aside>,
    document.body,
  );
}

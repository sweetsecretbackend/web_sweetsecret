"use client";

import { createContext, Fragment, useContext, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { fillVars, normalizeText, parseText, SITE_TEXTS, type SiteTextKey, type SiteTexts } from "@/lib/site-texts";
import { saveSiteText } from "@/lib/site-text-actions";
import type { SiteImageKey } from "@/lib/catalog";
import type { SiteImageData } from "@/lib/site-images";

// Contenido editable del sitio: textos y fotos por posición, leídos de la base
// de datos en el layout raíz. Fuera del modo edición, <Txt> y <SiteImg> pintan
// lo guardado. En modo edición (solo admin), cada texto se marca con un
// contorno y se escribe encima; las fotos se cambian desde ImageEditor. Los
// cambios se ven al momento en la página (estado local) y se guardan aparte.

export const EDIT_FLAG = "ss-editar";

const noop = () => () => {};

export type SiteImages = Partial<Record<SiteImageKey, SiteImageData>>;
type Status = { kind: "saving" | "saved" | "error"; label: string; error?: string } | null;

interface Ctx {
  texts: SiteTexts;
  images: SiteImages;
  isAdmin: boolean;
  editing: boolean;
  status: Status;
  setText: (key: SiteTextKey, value: string) => void;
  /** null = sin foto; undefined = volver a lo guardado. */
  setImage: (key: SiteImageKey, value: SiteImageData | null | undefined) => void;
  setStatus: (s: Status) => void;
  /** Posición cuya foto se está editando en el panel. */
  imageSlot: SiteImageKey | null;
  openImage: (key: SiteImageKey | null) => void;
  /** Texto que se está escribiendo ahora (la barra ofrece volver al original). */
  activeText: SiteTextKey | null;
  setActiveText: (key: SiteTextKey | null) => void;
}

const SiteContentContext = createContext<Ctx | null>(null);

export function SiteContentProvider({
  texts: savedTexts,
  images: savedImages,
  isAdmin,
  children,
}: {
  texts: SiteTexts;
  images: SiteImages;
  isAdmin: boolean;
  children: React.ReactNode;
}) {
  const [textOverrides, setTextOverrides] = useState<Partial<SiteTexts>>({});
  const [imageOverrides, setImageOverrides] = useState<Partial<Record<SiteImageKey, SiteImageData | null>>>({});
  const [status, setStatus] = useState<Status>(null);
  const [imageSlot, openImage] = useState<SiteImageKey | null>(null);
  const [activeText, setActiveText] = useState<SiteTextKey | null>(null);

  // El modo edición se decide antes de pintar (script de arranque del Loader,
  // con la marca en sessionStorage); aquí solo cuenta si además es admin.
  const flagged = useSyncExternalStore(
    noop,
    () => document.documentElement.classList.contains("ss-editando"),
    () => false,
  );
  const editing = flagged && isAdmin;

  // Una marca que quedó de otra sesión sin ser admin: fuera.
  useEffect(() => {
    if (!flagged || isAdmin) return;
    document.documentElement.classList.remove("ss-editando");
    try {
      sessionStorage.removeItem(EDIT_FLAG);
    } catch {}
  }, [flagged, isAdmin]);

  const images: SiteImages = { ...savedImages };
  for (const [key, value] of Object.entries(imageOverrides) as [SiteImageKey, SiteImageData | null][]) {
    if (value) images[key] = value;
    else delete images[key];
  }

  const value: Ctx = {
    texts: { ...savedTexts, ...textOverrides },
    images,
    isAdmin,
    editing,
    status,
    setText: (key, v) => setTextOverrides((o) => ({ ...o, [key]: v })),
    setImage: (key, v) =>
      setImageOverrides((o) => {
        const next = { ...o };
        if (v === undefined) delete next[key];
        else next[key] = v;
        return next;
      }),
    setStatus,
    imageSlot,
    openImage,
    activeText,
    setActiveText,
  };
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error("useSiteContent fuera de SiteContentProvider");
  return ctx;
}

/** Texto plano de una posición (para aria-label y similares). */
export function useText(key: SiteTextKey, vars?: Record<string, string>) {
  return fillVars(useSiteContent().texts[key], vars).replace(/\*/g, "").replace(/\n/g, " ");
}

function renderText(
  value: string,
  italicClass: string,
  line?: (content: React.ReactNode, index: number) => React.ReactNode,
) {
  return parseText(value).map((runs, i) => {
    const content = runs.map((run, j) =>
      run.italic ? (
        <span key={j} className={italicClass}>
          {run.text}
        </span>
      ) : (
        // Tal cual se escribió: los titulares, etiquetas y botones van en
        // mayúsculas por CSS, pero un texto editable manda él (si se escribe
        // en minúsculas, se ve en minúsculas).
        <span key={j} className="normal-case">
          {run.text}
        </span>
      ),
    );
    // Con envoltorio por línea (bloques), un espacio entre líneas: no se ve,
    // pero así los lectores de pantalla no juntan las palabras.
    if (line)
      return (
        <Fragment key={i}>
          {i > 0 && " "}
          {line(content, i)}
        </Fragment>
      );
    return (
      <Fragment key={i}>
        {i > 0 && <br />}
        {content}
      </Fragment>
    );
  });
}

export function Txt({
  k,
  vars,
  italicClass = "cursiva",
  line,
  lineClass,
  block = false,
}: {
  k: SiteTextKey;
  /** Datos que se rellenan en el texto: {categoria}… */
  vars?: Record<string, string>;
  /** Clase de los tramos en *cursiva*. */
  italicClass?: string;
  /** Envoltorio de cada línea (p. ej. las máscaras del titular de la portada).
   *  Solo desde componentes de cliente; desde el servidor, `lineClass`. */
  line?: (content: React.ReactNode, index: number) => React.ReactNode;
  /** Cada línea en un <span> con esta clase (usable desde el servidor). */
  lineClass?: string;
  /** En modo edición, el contorno ocupa el ancho (textos con líneas en bloque). */
  block?: boolean;
}) {
  const { texts, editing } = useSiteContent();
  const value = texts[k];
  const wrap = line ?? (lineClass !== undefined ? (content: React.ReactNode) => <span className={lineClass}>{content}</span> : undefined);
  const formatted = renderText(fillVars(value, vars), italicClass, wrap);
  if (!editing) return <>{formatted}</>;
  return <EditableText k={k} value={value} formatted={formatted} block={block} />;
}

/** Lo escrito, tal cual: sin pasar por el CSS (innerText aplicaría, p. ej.,
 *  las mayúsculas de los titulares). Los saltos pueden llegar como texto, como
 *  <br> o como bloques, según el navegador. */
function readRaw(el: HTMLElement): string {
  let out = "";
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) out += node.textContent ?? "";
    else if (node.nodeName === "BR") out += "\n";
    else {
      const isBlock = node.nodeName === "DIV" || node.nodeName === "P";
      if (isBlock && out && !out.endsWith("\n")) out += "\n";
      node.childNodes.forEach(walk);
    }
  };
  el.childNodes.forEach(walk);
  return out;
}

function EditableText({
  k,
  value,
  formatted,
  block,
}: {
  k: SiteTextKey;
  value: string;
  formatted: React.ReactNode;
  block: boolean;
}) {
  const { setText, setStatus, setActiveText } = useSiteContent();
  const [active, setActiveState] = useState(false);
  const setActive = (on: boolean) => {
    setActiveState(on);
    setActiveText(on ? k : null);
  };
  const [, startTransition] = useTransition();
  const field = useRef<HTMLSpanElement>(null);
  const slot = SITE_TEXTS[k];
  const vars: readonly string[] = "vars" in slot ? slot.vars : [];

  // Al activarlo, el texto se escribe en crudo (con sus asteriscos) y el
  // cursor se pone al final.
  useEffect(() => {
    const el = field.current;
    if (!active || !el) return;
    el.textContent = value;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    // Solo al activar: mientras se escribe, el contenido es del navegador.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const commit = () => {
    const raw = field.current ? readRaw(field.current) : value;
    setActive(false);
    // Vacío también vale: el texto desaparece de la web (en modo edición queda
    // un hueco para volver a escribir).
    const next = normalizeText(raw);
    if (next === value) return;
    // Se ve ya en la página; si el guardado falla, vuelve lo de antes.
    const previous = value;
    setText(k, next);
    setStatus({ kind: "saving", label: slot.label });
    startTransition(async () => {
      const result = await saveSiteText(k, raw);
      if (result.ok) {
        setText(k, result.value);
        setStatus({ kind: "saved", label: slot.label });
      } else {
        setText(k, previous);
        setStatus({ kind: "error", label: slot.label, error: result.error });
      }
    });
  };

  // Las dos formas llevan `key` distinta: así React crea un elemento nuevo al
  // cambiar de una a otra en vez de reutilizar el que el navegador ha llenado
  // al escribir (si no, el texto salía repetido).
  if (active) {
    return (
      <span
        key="escribiendo"
        ref={field}
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        data-txt
        aria-label={`Editar: ${slot.label}`}
        title={vars.length ? `Se rellena solo: ${vars.map((v) => `{${v}}`).join(", ")}` : undefined}
        spellCheck
        className={`ss-editable ss-editable-activo ${block ? "block" : ""}`}
        onBlur={commit}
        onKeyDown={(e) => {
          // Igual en todos los textos: Intro guarda, Mayús+Intro salta de
          // línea (lo hace el navegador) y Esc deshace.
          if (e.key === "Escape") {
            e.preventDefault();
            if (field.current) field.current.textContent = value;
            field.current?.blur();
          } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            field.current?.blur();
          }
        }}
      />
    );
  }

  return (
    <span
      key="texto"
      role="button"
      tabIndex={0}
      data-txt
      data-vacio={value ? undefined : ""}
      title={`Editar: ${slot.label}`}
      className={`ss-editable ${block ? "block" : ""}`}
      onClick={() => setActive(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActive(true);
        }
      }}
    >
      {formatted}
    </span>
  );
}

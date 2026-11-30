"use client";

import { useId, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import type { SiteTextKey } from "@/lib/site-texts";
import { Txt } from "@/components/edit/SiteContent";

// Piezas de los formularios de cuenta.

/** Cabecera de cada página: etiqueta, titular con su cursiva y una frase
 *  (textos editables desde el modo edición). */
export function AuthHeading({ title, text }: { title: SiteTextKey; text?: SiteTextKey }) {
  return (
    <header className="grid gap-4">
      <p className="pastilla justify-self-start">
        <Txt k="cuenta.etiqueta" />
      </p>
      <h1 className="titular text-[clamp(36px,4vw,50px)]">
        <Txt k={title} />
      </h1>
      {text && (
        <p className="text-[15px] leading-relaxed text-tinta-suave">
          <Txt k={text} />
        </p>
      )}
    </header>
  );
}

/** Aspecto de los campos de texto (también los desplegables y el de notas de la cesta). */
export const FIELD_CLASS =
  "w-full rounded-[12px] border border-cordel/70 bg-papel/50 px-4 text-[16px] transition-[border-color,box-shadow,background-color] duration-200 focus:border-tinta focus:bg-white focus:shadow-[0_0_0_4px_rgb(46_42_34/0.07)] focus-visible:outline-none";

export function Field({
  label,
  name,
  type = "text",
  autoComplete,
  defaultValue,
  minLength,
  hint,
  autoFocus,
  required = true,
  inputMode,
  pattern,
  maxLength,
  className,
}: {
  label: string;
  name: string;
  type?: "text" | "email" | "password" | "tel";
  autoComplete?: string;
  defaultValue?: string;
  minLength?: number;
  hint?: string;
  autoFocus?: boolean;
  required?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  pattern?: string;
  maxLength?: number;
  className?: string;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={`grid content-start gap-2 ${className ?? ""}`}>
      <label htmlFor={id} className="rotulo text-[11px] text-tinta-suave">
        {label}
        {!required && <span className="normal-case tracking-normal"> (opcional)</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && visible ? "text" : type}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          minLength={minLength}
          autoFocus={autoFocus}
          required={required}
          inputMode={inputMode}
          pattern={pattern}
          maxLength={maxLength}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${FIELD_CLASS} h-12 ${
            isPassword ? "pr-12" : ""
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
            className="absolute inset-y-0 right-1 my-auto grid size-10 place-items-center rounded-full text-tinta-suave transition-colors hover:bg-crema hover:text-tinta"
          >
            {visible ? <EyeOff aria-hidden strokeWidth={1.5} className="size-[18px]" /> : <Eye aria-hidden strokeWidth={1.5} className="size-[18px]" />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-[12px] text-tinta-suave">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Botón de envío con su estado mientras se procesa. */
export function Submit({ children, pending: pendingLabel, disabled }: { children: React.ReactNode; pending: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} aria-live="polite" className="pildora pildora-tinta mt-2 w-full disabled:cursor-wait! disabled:opacity-80!">
      <span className="pildora-texto">{pending ? pendingLabel : children}</span>
      <span className="circulo circulo-papel">
        {pending ? (
          <span aria-hidden className="size-4 animate-spin rounded-full border-[1.5px] border-tinta/25 border-t-tinta" />
        ) : (
          <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
        )}
      </span>
    </button>
  );
}

/** Error (rosa) o aviso (crema) encima del formulario. */
export function Notice({ tone, children }: { tone: "error" | "info"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`animate-[aviso_400ms_var(--ease-salida)] rounded-[12px] px-4 py-3 text-[14px] leading-snug ${
        tone === "error" ? "bg-delicias/40 text-[#6e2f26]" : "bg-crema text-tinta"
      }`}
    >
      {children}
    </p>
  );
}

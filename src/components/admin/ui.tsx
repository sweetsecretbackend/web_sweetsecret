"use client";

import { useId } from "react";
import { Minus, Plus } from "lucide-react";

// Piezas del panel de administración: sencillas, grandes y claras (lo usa la
// dueña, no la clientela). Paleta de la web, sin verde.

export const inputClass =
  "h-11 w-full rounded-[10px] border border-cordel/70 bg-white px-3.5 text-[15px] text-tinta placeholder:text-tinta-suave/60 transition-colors focus:border-tinta focus-visible:outline-none aria-[invalid=true]:border-[#a8473a]";

export const textareaClass =
  "min-h-28 w-full rounded-[10px] border border-cordel/70 bg-white px-3.5 py-3 text-[15px] leading-relaxed text-tinta placeholder:text-tinta-suave/60 transition-colors focus:border-tinta focus-visible:outline-none";

export const buttonClass = {
  primary:
    "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-tinta px-5 text-[14px] font-medium text-papel transition-[scale,opacity] hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
  secondary:
    "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-cordel/80 bg-white px-5 text-[14px] font-medium text-tinta transition-colors hover:border-tinta disabled:pointer-events-none disabled:opacity-45",
  ghost:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-tinta-suave transition-colors hover:bg-crema hover:text-tinta disabled:pointer-events-none disabled:opacity-40",
  danger:
    "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#8f3a2e] px-5 text-[14px] font-medium text-papel transition-[scale,opacity] hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
};

/** Bloque del formulario con su título. */
export function Card({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-[16px] border border-cordel/40 bg-white p-5 md:p-6 ${className}`}>
      <header className="mb-5">
        <h2 className="text-[16px] font-semibold">{title}</h2>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-tinta-suave">{description}</p>}
      </header>
      <div className="grid gap-5">{children}</div>
    </section>
  );
}

/** Etiqueta + campo + ayuda o error. */
export function Field({
  label,
  hint,
  error,
  optional = false,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string | null;
  optional?: boolean;
  children: (id: string, describedBy: string | undefined) => React.ReactNode;
}) {
  const id = useId();
  const noteId = `${id}-nota`;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="flex items-baseline gap-2 text-[13px] font-medium">
        {label}
        {optional && <span className="text-[12px] font-normal text-tinta-suave">opcional</span>}
      </label>
      {children(id, hint || error ? noteId : undefined)}
      {error ? (
        <p id={noteId} role="alert" className="text-[13px] text-[#8f3a2e]">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="text-[12px] leading-relaxed text-tinta-suave">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Interruptor con su explicación. */
export function Toggle({
  checked,
  onChange,
  label,
  hint,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint?: React.ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-0.5">
        <label htmlFor={id} className="text-[14px] font-medium">
          {label}
        </label>
        {hint && (
          <span id={`${id}-nota`} className="text-[12px] leading-relaxed text-tinta-suave">
            {hint}
          </span>
        )}
      </div>
      <Switch id={id} checked={checked} onChange={onChange} disabled={disabled} describedBy={hint ? `${id}-nota` : undefined} />
    </div>
  );
}

/** Solo el interruptor (para tablas). */
export function Switch({
  id,
  checked,
  onChange,
  disabled = false,
  label,
  describedBy,
}: {
  id?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  label?: string;
  describedBy?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-50 ${
        checked ? "bg-tinta" : "bg-cordel/50"
      }`}
    >
      <span
        className={`absolute left-0.5 size-5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-transform duration-200 ease-[var(--ease-salida)] ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

/** Número entero con − y +. */
export function Stepper({
  id,
  value,
  onChange,
  invalid = false,
  describedBy,
}: {
  id: string;
  value: number;
  onChange: (value: number) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const set = (n: number) => onChange(Math.max(0, Math.min(99999, Number.isFinite(n) ? Math.round(n) : 0)));
  return (
    <div className="flex h-11 w-fit items-center rounded-[10px] border border-cordel/70 bg-white focus-within:border-tinta">
      <button type="button" aria-label="Uno menos" onClick={() => set(value - 1)} className="grid h-full w-11 place-items-center text-tinta-suave hover:text-tinta">
        <Minus aria-hidden className="size-4" />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        value={value}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(e) => set(e.target.valueAsNumber)}
        onFocus={(e) => e.target.select()}
        className="cifra h-full w-16 bg-transparent text-center text-[15px] [appearance:textfield] focus-visible:outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" aria-label="Uno más" onClick={() => set(value + 1)} className="grid h-full w-11 place-items-center text-tinta-suave hover:text-tinta">
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}

/** Precio en euros, escrito como se quiera («12,5», «12.50»…). */
export function PriceInput({
  id,
  value,
  onChange,
  invalid = false,
  describedBy,
  placeholder = "0,00",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
}) {
  return (
    <div className="relative w-40">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value.replace(/[^\d,.]/g, ""))}
        className={`${inputClass} cifra pr-9 text-right`}
      />
      <span aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[15px] text-tinta-suave">
        €
      </span>
    </div>
  );
}

/** Píldora de estado en los listados. */
export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "dark" | "warn" | "soft"; children: React.ReactNode }) {
  const tones = {
    neutral: "border border-cordel/70 text-tinta-suave",
    dark: "bg-tinta text-papel",
    warn: "bg-delicias/45 text-[#7a3326]",
    soft: "bg-crema text-tinta",
  };
  return <span className={`inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-medium ${tones[tone]}`}>{children}</span>;
}

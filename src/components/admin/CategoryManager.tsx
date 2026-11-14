"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { CATEGORY_SWATCHES, isHexColor } from "@/lib/catalog";
import type { Category } from "@/lib/types";
import { deleteCategory, moveCategory, saveCategory } from "@/app/admin/actions";
import { buttonClass, Card, Field, inputClass } from "./ui";

// Categorías de producto: nombre, color (el sombreado de sus tarjetas, las
// flechas de su carrusel y el fondo de su ficha) y la frase de su tanda en la
// tienda. Se ordenan con flechas (el orden de los filtros y las tandas) y
// solo se borran vacías.

export type AdminCategory = Category & { products: number };

export function CategoryManager({ categories }: { categories: AdminCategory[] }) {
  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-8">
        <div>
          <h1 className="text-[26px] font-semibold">Categorías</h1>
          <p className="text-[14px] text-tinta-suave">
            Las secciones de la tienda, en este orden. El color se ve en las tarjetas de sus productos y en su ficha.
          </p>
        </div>
        <Link href="/admin/productos" className={buttonClass.secondary}>
          Volver a productos
        </Link>
      </header>

      <NewCategory />

      <div className="grid gap-4">
        {categories.map((c, i) => (
          <CategoryRow key={c.id} category={c} first={i === 0} last={i === categories.length - 1} />
        ))}
      </div>
    </div>
  );
}

/** Colores sugeridos + cualquier otro. */
function ColorPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const custom = !CATEGORY_SWATCHES.some((s) => s.color === value.toLowerCase());
  return (
    <div role="radiogroup" aria-label="Color" className="flex flex-wrap items-center gap-2">
      {CATEGORY_SWATCHES.map((s) => {
        const on = s.color === value.toLowerCase();
        return (
          <button
            key={s.color}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={s.label}
            title={s.label}
            onClick={() => onChange(s.color)}
            className={`grid size-9 place-items-center rounded-full border transition-[scale] hover:scale-110 ${on ? "border-tinta" : "border-black/10"}`}
            style={{ backgroundColor: s.color }}
          >
            {on && <Check aria-hidden className="size-4 text-tinta" />}
          </button>
        );
      })}
      <label
        className={`relative flex h-9 cursor-pointer items-center gap-2 rounded-full border pl-1 pr-3 text-[13px] ${custom ? "border-tinta" : "border-cordel/70"}`}
        title="Elegir otro color"
      >
        <span className="size-7 rounded-full border border-black/10" style={{ backgroundColor: isHexColor(value) ? value : "#ffffff" }} />
        Otro
        <input type="color" value={isHexColor(value) ? value : "#dcc19e"} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}

/** Así se verá: una tarjeta blanca con el sombreado del color. */
function Preview({ color, name }: { color: string; name: string }) {
  return (
    <div className="grid place-items-center rounded-[12px] bg-crema p-6">
      <div
        style={{ "--tinte": isHexColor(color) ? color : "#dcc19e" } as React.CSSProperties}
        className="sombra-tinte grid aspect-[3/4] w-32 content-between rounded-[12px] bg-white p-2.5"
      >
        <span className="pastilla w-fit max-w-full truncate border-cordel/60 text-[8px]">{name || "Categoría"}</span>
        <span className="flex justify-between text-[9px] font-medium uppercase tracking-[0.05em]">
          <span>Producto</span>
          <span>12,00 €</span>
        </span>
      </div>
    </div>
  );
}

function useSave() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const run = (action: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError(null);
      setSaved(false);
      const result = await action();
      if (!result.ok) setError(result.error ?? "No se ha podido guardar.");
      else {
        setSaved(true);
        after?.();
        router.refresh();
      }
    });
  return { pending, error, saved, run };
}

function NewCategory() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(CATEGORY_SWATCHES[4].color);
  const [intro, setIntro] = useState("");
  const { pending, error, run } = useSave();

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${buttonClass.primary} w-fit`}>
        <Plus aria-hidden className="size-4" />
        Nueva categoría
      </button>
    );
  }

  return (
    <Card title="Nueva categoría" description="Sale en la tienda en cuanto tenga algún producto activo.">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_200px]">
        <div className="grid gap-5">
          <Field label="Nombre" error={error}>
            {(id, note) => (
              <input id={id} value={name} maxLength={40} autoFocus onChange={(e) => setName(e.target.value)} placeholder="Cosmética natural" aria-describedby={note} className={inputClass} />
            )}
          </Field>
          <Field label="Color">{() => <ColorPicker value={color} onChange={setColor} />}</Field>
          <Field label="Frase en la tienda" optional hint="Sale encima del nombre de la categoría, en gris: «Para cuidarte por dentro y por fuera,»">
            {(id, note) => <input id={id} value={intro} maxLength={120} onChange={(e) => setIntro(e.target.value)} aria-describedby={note} className={inputClass} />}
          </Field>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pending || !name.trim()}
              onClick={() =>
                run(
                  () => saveCategory({ name, color, intro }),
                  () => {
                    setName("");
                    setIntro("");
                    setOpen(false);
                  },
                )
              }
              className={buttonClass.primary}
            >
              {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              Crear categoría
            </button>
            <button type="button" onClick={() => setOpen(false)} className={buttonClass.secondary}>
              Cancelar
            </button>
          </div>
        </div>
        <Preview color={color} name={name} />
      </div>
    </Card>
  );
}

function CategoryRow({ category, first, last }: { category: AdminCategory; first: boolean; last: boolean }) {
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState(category.color);
  const [intro, setIntro] = useState(category.intro ?? "");
  const [confirming, setConfirming] = useState(false);
  const { pending, error, saved, run } = useSave();
  const dirty = name !== category.name || color !== category.color || intro !== (category.intro ?? "");

  return (
    <section className="rounded-[16px] border border-cordel/40 bg-white p-5 md:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-[16px] font-semibold">
          <span aria-hidden className="size-4 rounded-full border border-black/10" style={{ backgroundColor: category.color }} />
          {category.name}
          <span className="text-[13px] font-normal text-tinta-suave">
            {category.products === 1 ? "1 producto" : `${category.products} productos`} · /productos?categoria={category.slug}
          </span>
        </h2>
        <div className="flex items-center gap-1">
          <button type="button" aria-label={`Subir ${category.name}`} disabled={first || pending} onClick={() => run(() => moveCategory(category.id, -1))} className={`${buttonClass.ghost} size-9 px-0`}>
            <ArrowUp aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label={`Bajar ${category.name}`} disabled={last || pending} onClick={() => run(() => moveCategory(category.id, 1))} className={`${buttonClass.ghost} size-9 px-0`}>
            <ArrowDown aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_200px]">
        <div className="grid gap-5">
          <Field label="Nombre">
            {(id) => <input id={id} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={inputClass} />}
          </Field>
          <Field label="Color">{() => <ColorPicker value={color} onChange={setColor} />}</Field>
          <Field label="Frase en la tienda" optional hint="Sale encima del nombre de la categoría, en su carrusel de /productos.">
            {(id, note) => <input id={id} value={intro} maxLength={120} onChange={(e) => setIntro(e.target.value)} aria-describedby={note} className={inputClass} />}
          </Field>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={!dirty || pending} onClick={() => run(() => saveCategory({ id: category.id, name, color, intro }))} className={buttonClass.primary}>
              {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              Guardar
            </button>
            {dirty && (
              <button
                type="button"
                onClick={() => {
                  setName(category.name);
                  setColor(category.color);
                  setIntro(category.intro ?? "");
                }}
                className={buttonClass.ghost}
              >
                Deshacer
              </button>
            )}
            {saved && !dirty && (
              <span className="flex items-center gap-1.5 text-[13px]">
                <Check aria-hidden className="size-4" /> Guardado
              </span>
            )}
            <span className="flex-1" />
            {category.products > 0 ? (
              <span className="text-[12px] text-tinta-suave">Para borrarla, mueve antes sus productos a otra categoría.</span>
            ) : !confirming ? (
              <button type="button" onClick={() => setConfirming(true)} className={`${buttonClass.ghost} hover:text-[#8f3a2e]`}>
                <Trash2 aria-hidden className="size-4" />
                Borrar
              </button>
            ) : (
              <span className="flex items-center gap-2">
                <span className="text-[13px] font-medium">¿Borrarla?</span>
                <button type="button" disabled={pending} onClick={() => run(() => deleteCategory(category.id))} className={`${buttonClass.danger} h-9 px-4 text-[13px]`}>
                  Sí, borrar
                </button>
                <button type="button" onClick={() => setConfirming(false)} className={`${buttonClass.secondary} h-9 px-4 text-[13px]`}>
                  No
                </button>
              </span>
            )}
          </div>
          {error && (
            <p role="alert" className="text-[13px] text-[#8f3a2e]">
              {error}
            </p>
          )}
        </div>
        <Preview color={color} name={name} />
      </div>
    </section>
  );
}

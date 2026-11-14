"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProductInput } from "@/lib/admin-types";
import type { Category } from "@/lib/types";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { Card, Field, inputClass, PriceInput, Stepper, textareaClass, Toggle } from "./ui";
import { NameList, type Row } from "./NameList";
import { PhotoField } from "./PhotoField";
import { DeleteZone, FormHeader, useFormShortcuts, type SaveStatus } from "./FormChrome";

// Alta y edición de un producto: todo lo que se ve en la tienda y en su ficha.

type FormState = Omit<ProductInput, "variants"> & { variants: Row[] };

/** Lo que cuenta para saber si hay cambios (sin las claves de pantalla). */
const snapshot = (f: FormState) => JSON.stringify({ ...f, variants: f.variants.map((v) => ({ id: v.id, name: v.name.trim() })) });

export function ProductForm({ initial, categories }: { initial: FormState; categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial);
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Lo último guardado: para saber si hay cambios y qué foto es la buena.
  const [savedSnapshot, setSavedSnapshot] = useState(() => snapshot(initial));
  const savedImage = useRef(initial.imageUrl);
  const isNew = !initial.id;
  const dirty = snapshot(form) !== savedSnapshot;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key as string]) setErrors((e) => ({ ...e, [key as string]: "" }));
  };

  const save = useCallback(async () => {
    if (status.kind === "saving") return;
    setStatus({ kind: "saving" });
    const result = await saveProduct({ ...form, variants: form.variants.map(({ id, name }) => ({ id, name })) });
    if (!result.ok) {
      setStatus({ kind: "error", message: result.error });
      if (result.field) setErrors({ [result.field]: result.error });
      return;
    }
    setErrors({});
    savedImage.current = form.imageUrl;
    setSavedSnapshot(snapshot(form));
    setStatus({ kind: "saved" });
    if (isNew) router.replace(`/admin/productos/${result.id}`);
    else router.refresh();
  }, [form, isNew, router, status.kind]);

  useFormShortcuts(dirty, () => void save());

  const category = categories.find((c) => c.id === form.categoryId);
  const savedCategory = categories.find((c) => c.id === initial.categoryId);

  return (
    <div>
      <FormHeader
        backHref="/admin/productos"
        backLabel="Productos"
        title={isNew ? "Nuevo producto" : form.name || "Producto sin nombre"}
        subtitle={isNew ? undefined : category?.name}
        viewHref={isNew || !savedCategory ? undefined : `/productos/${savedCategory.slug}/${initial.id}`}
        dirty={dirty}
        status={status}
        onSave={() => void save()}
        isNew={isNew}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-6">
          <Card title="Información">
            <Field label="Nombre" error={errors.name}>
              {(id, note) => (
                <input
                  id={id}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Vela de soja en tarro de cristal"
                  aria-invalid={!!errors.name}
                  aria-describedby={note}
                  className={inputClass}
                  autoFocus={isNew}
                />
              )}
            </Field>
            <Field label="Descripción" optional hint="Se lee en la ficha del producto. Puedes usar saltos de línea.">
              {(id, note) => (
                <textarea
                  id={id}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  aria-describedby={note}
                  className={textareaClass}
                />
              )}
            </Field>
            <Field label="Etiqueta" optional hint="Una o dos palabras que salen sobre la foto: «Hecha a mano», «Novedad», «Favorito»…">
              {(id, note) => (
                <input
                  id={id}
                  value={form.tag}
                  maxLength={40}
                  onChange={(e) => set("tag", e.target.value)}
                  aria-describedby={note}
                  className={`${inputClass} max-w-sm`}
                />
              )}
            </Field>
          </Card>

          <Card
            title="Categoría"
            description={
              <>
                En qué apartado de la tienda sale; su color es el de la tarjeta y la ficha.{" "}
                <a href="/admin/categorias" className="underline underline-offset-2 hover:text-tinta">
                  Crear o cambiar categorías
                </a>
              </>
            }
          >
            {errors.category && (
              <p role="alert" className="text-[13px] text-[#8f3a2e]">
                {errors.category}
              </p>
            )}
            <div role="radiogroup" aria-label="Categoría" className="flex flex-wrap gap-2">
              {categories.map((c) => {
                const on = form.categoryId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("categoryId", c.id)}
                    className={`flex h-11 items-center gap-2 rounded-full border px-5 text-[14px] font-medium transition-colors ${
                      on ? "border-tinta bg-tinta text-papel" : "border-cordel/80 bg-white hover:border-tinta"
                    }`}
                  >
                    <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card title="Precio y stock">
            <div className="flex flex-wrap gap-x-10 gap-y-5">
              <Field label="Precio" error={errors.price} hint="Con IVA, tal cual se cobra.">
                {(id, note) => (
                  <PriceInput id={id} value={form.price} onChange={(v) => set("price", v)} invalid={!!errors.price} describedBy={note} />
                )}
              </Field>
              <Field label="Stock" error={errors.stock} hint={form.stock === 0 ? "Con 0 sale como agotado y no se puede comprar." : "Unidades disponibles."}>
                {(id, note) => <Stepper id={id} value={form.stock} onChange={(v) => set("stock", v)} invalid={!!errors.stock} describedBy={note} />}
              </Field>
            </div>
          </Card>

          <Card
            title="Variantes"
            description="Opciones del mismo producto (aromas, colores, acabados…). El cliente elige una al comprar y comparten el stock. Sin variantes, se compra tal cual."
          >
            <NameList
              items={form.variants}
              onChange={(v) => set("variants", v)}
              addPlaceholder="Añade una variante (por ejemplo, Lavanda) y pulsa Intro"
              itemLabel="variante"
            />
          </Card>

          {!isNew && (
            <DeleteZone
              what="el producto"
              explanation="Desaparece de la tienda y de las cestas. Los pedidos ya hechos lo conservan. Si solo quieres esconderlo un tiempo, desactívalo."
              onDelete={async () => {
                const result = await deleteProduct(initial.id!);
                if (!result.ok) return result.error;
                setSavedSnapshot(snapshot(form)); // sin aviso de cambios al salir
                router.replace("/admin/productos");
                return null;
              }}
            />
          )}
        </div>

        <div className="grid gap-6 lg:sticky lg:top-28">
          <Card title="Foto">
            <PhotoField
              value={form.imageUrl}
              onChange={(url) => set("imageUrl", url)}
              folder="productos"
              isSaved={(url) => url === savedImage.current}
              aspect="4 / 5"
              error={errors.image}
            />
          </Card>
          <Card title="Visibilidad">
            <Toggle checked={form.isActive} onChange={(v) => set("isActive", v)} label="Activo" hint="Se ve en la tienda. Desactivado, queda guardado pero escondido." />
            <Toggle checked={form.isOffer} onChange={(v) => set("isOffer", v)} label="Oferta" hint="Pone la etiqueta «Oferta». El precio es el que escribas arriba." />
          </Card>
        </div>
      </div>
    </div>
  );
}

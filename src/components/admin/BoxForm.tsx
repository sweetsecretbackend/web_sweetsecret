"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { BOX_TINTS, type BoxTint } from "@/lib/catalog";
import type { BoxInput } from "@/lib/admin-types";
import { deleteBox, saveBox } from "@/app/admin/actions";
import { buttonClass, Card, Field, inputClass, PriceInput, Stepper, textareaClass, Toggle } from "./ui";
import { NameList, newRow, type Row } from "./NameList";
import { PhotoField } from "./PhotoField";
import { DeleteZone, FormHeader, useFormShortcuts, type SaveStatus } from "./FormChrome";

// Alta y edición de una caja prediseñada: lo que se ve en /regalos (y en la
// portada) y su contenido. Cada componente es fijo o «a elegir» entre
// varias opciones.

export interface ComponentRow extends Row {
  /** «A elegir» (con opciones) o fijo. */
  choice: boolean;
  options: Row[];
}

type FormState = Omit<BoxInput, "components"> & { components: ComponentRow[] };

const clean = (f: FormState): BoxInput => ({
  ...f,
  components: f.components.map((c) => ({
    id: c.id,
    name: c.name.trim(),
    // Un componente «a elegir» sin opciones se guarda como fijo.
    options: c.choice ? c.options.map(({ id, name, imageUrl }) => ({ id, name: name.trim(), imageUrl: imageUrl ?? null })) : [],
  })),
});
const snapshot = (f: FormState) => JSON.stringify(clean(f));

export function BoxForm({ initial, slug }: { initial: FormState; slug?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial);
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedSnapshot, setSavedSnapshot] = useState(() => snapshot(initial));
  const savedImage = useRef(initial.imageUrl);
  // Fotos de las opciones ya guardadas (las demás son subidas pendientes).
  const savedOptionPhotos = useRef(new Set(initial.components.flatMap((c) => c.options.map((o) => o.imageUrl).filter(Boolean))));
  const [newComponent, setNewComponent] = useState("");
  const isNew = !initial.id;
  const dirty = snapshot(form) !== savedSnapshot;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key as string]) setErrors((e) => ({ ...e, [key as string]: "" }));
  };
  const setComponent = (key: string, patch: Partial<ComponentRow>) =>
    set(
      "components",
      form.components.map((c) => (c.key === key ? { ...c, ...patch } : c)),
    );
  const moveComponent = (i: number, d: -1 | 1) => {
    const next = [...form.components];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    set("components", next);
  };
  const addComponent = () => {
    const name = newComponent.replace(/\s+/g, " ").trim();
    if (!name) return;
    set("components", [...form.components, { ...newRow(name), choice: false, options: [] }]);
    setNewComponent("");
  };

  const save = useCallback(async () => {
    if (status.kind === "saving") return;
    setStatus({ kind: "saving" });
    const result = await saveBox(clean(form));
    if (!result.ok) {
      setStatus({ kind: "error", message: result.error });
      if (result.field) setErrors({ [result.field]: result.error });
      return;
    }
    setErrors({});
    savedImage.current = form.imageUrl;
    savedOptionPhotos.current = new Set(form.components.flatMap((c) => c.options.map((o) => o.imageUrl).filter(Boolean)));
    setSavedSnapshot(snapshot(form));
    setStatus({ kind: "saved" });
    if (isNew) router.replace(`/admin/cajas/${result.id}`);
    else router.refresh();
  }, [form, isNew, router, status.kind]);

  useFormShortcuts(dirty, () => void save());

  const availability =
    form.stock > 0 ? `En stock (${form.stock})` : form.allowBackorder ? "Se prepara por encargo" : "Agotada: no se puede comprar";

  return (
    <div>
      <FormHeader
        backHref="/admin/cajas"
        backLabel="Cajas"
        title={isNew ? "Nueva caja" : form.name || "Caja sin nombre"}
        subtitle={slug ? `En la web: /cajas/${slug}` : undefined}
        viewHref={isNew ? undefined : "/regalos"}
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
                  placeholder="Care & Cozy"
                  aria-invalid={!!errors.name}
                  aria-describedby={note}
                  className={inputClass}
                  autoFocus={isNew}
                />
              )}
            </Field>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Ocasión" optional hint="Etiqueta corta junto al nombre: «Autocuidado», «Parejas»…">
                {(id, note) => (
                  <input id={id} value={form.occasion} maxLength={40} onChange={(e) => set("occasion", e.target.value)} aria-describedby={note} className={inputClass} />
                )}
              </Field>
              <Field label="Frase" optional hint="En cursiva bajo el nombre. Mejor corta.">
                {(id, note) => (
                  <input id={id} value={form.tagline} maxLength={160} onChange={(e) => set("tagline", e.target.value)} aria-describedby={note} className={inputClass} />
                )}
              </Field>
            </div>
            <Field label="Descripción" optional hint="Se lee en /regalos (en pantallas altas) y en la ficha de la caja.">
              {(id, note) => (
                <textarea id={id} value={form.description} onChange={(e) => set("description", e.target.value)} aria-describedby={note} className={textareaClass} />
              )}
            </Field>
          </Card>

          <Card title="Precio y disponibilidad" description={`Ahora mismo: ${availability}.`}>
            <div className="flex flex-wrap gap-x-10 gap-y-5">
              <Field
                label="Precio"
                optional
                error={errors.price}
                hint={form.price.trim() ? "Con el packaging incluido." : "Sin precio sale «Próximamente» y no se puede comprar."}
              >
                {(id, note) => (
                  <PriceInput id={id} value={form.price} onChange={(v) => set("price", v)} invalid={!!errors.price} describedBy={note} placeholder="Sin precio" />
                )}
              </Field>
              <Field label="Stock" error={errors.stock} hint="Cajas ya preparadas. Es independiente del stock de los productos.">
                {(id, note) => <Stepper id={id} value={form.stock} onChange={(v) => set("stock", v)} invalid={!!errors.stock} describedBy={note} />}
              </Field>
            </div>
            <Toggle
              checked={form.allowBackorder}
              onChange={(v) => set("allowBackorder", v)}
              label="Se puede pedir por encargo"
              hint="Sin stock, se puede comprar igual y se prepara después. Desactivado, sin stock sale «Agotada»."
            />
          </Card>

          <Card
            title="Qué lleva"
            description="El contenido de la caja, en orden. Un componente fijo va siempre; uno «a elegir» tiene varias opciones y el cliente escoge una (en la web pone «a elegir»)."
          >
            {form.components.length === 0 && <p className="text-[13px] text-tinta-suave">Todavía no tiene contenido. La caja se ve igual, sin la lista.</p>}
            <ol className="grid gap-3">
              {form.components.map((c, i) => (
                <li key={c.key} className="rounded-[12px] border border-cordel/50 bg-papel/60 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="cifra w-6 text-right text-[12px] text-tinta-suave">{i + 1}</span>
                    <input
                      value={c.name}
                      aria-label={`Nombre del componente ${i + 1}`}
                      onChange={(e) => setComponent(c.key, { name: e.target.value })}
                      className={`${inputClass} h-10 min-w-48 flex-1`}
                    />
                    <div role="radiogroup" aria-label={`Tipo de «${c.name}»`} className="flex rounded-full border border-cordel/70 bg-white p-0.5 text-[13px]">
                      {[
                        [false, "Fijo"],
                        [true, "A elegir"],
                      ].map(([value, label]) => (
                        <button
                          key={String(label)}
                          type="button"
                          role="radio"
                          aria-checked={c.choice === value}
                          onClick={() => setComponent(c.key, { choice: value as boolean })}
                          className={`h-8 rounded-full px-3.5 font-medium transition-colors ${c.choice === value ? "bg-tinta text-papel" : "text-tinta-suave hover:text-tinta"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => moveComponent(i, -1)} className={`${buttonClass.ghost} size-9 px-0`}>
                      <ArrowUp aria-hidden className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Bajar"
                      disabled={i === form.components.length - 1}
                      onClick={() => moveComponent(i, 1)}
                      className={`${buttonClass.ghost} size-9 px-0`}
                    >
                      <ArrowDown aria-hidden className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Quitar «${c.name}»`}
                      onClick={() => set("components", form.components.filter((x) => x.key !== c.key))}
                      className={`${buttonClass.ghost} size-9 px-0 hover:text-[#8f3a2e]`}
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </div>
                  {c.choice && (
                    <div className="mt-3 border-l-2 border-cordel/50 pl-4 md:ml-8">
                      <p className="mb-2 text-[12px] text-tinta-suave">
                        Opciones entre las que elige el cliente, cada una con su foto (pulsa el cuadrado para subirla)
                        {c.options.length === 0 && " · sin ninguna, se guarda como fijo"}:
                      </p>
                      <NameList
                        items={c.options}
                        onChange={(options) => setComponent(c.key, { options })}
                        addPlaceholder="Añade una opción y pulsa Intro"
                        itemLabel="opción"
                        photos={{ folder: "cajas", isSaved: (url) => savedOptionPhotos.current.has(url) }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ol>
            <div className="flex items-center gap-2">
              <input
                value={newComponent}
                placeholder="Añade un componente (por ejemplo, Vela) y pulsa Intro"
                aria-label="Nuevo componente"
                onChange={(e) => setNewComponent(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addComponent();
                  }
                }}
                className={`${inputClass} h-10 flex-1 border-dashed`}
              />
              <button type="button" onClick={addComponent} disabled={!newComponent.trim()} className={`${buttonClass.secondary} h-10 px-4 text-[13px]`}>
                <Plus aria-hidden className="size-4" />
                Añadir
              </button>
            </div>
          </Card>

          {!isNew && (
            <DeleteZone
              what="la caja"
              explanation="Desaparece de la web y de las cestas. Los pedidos ya hechos la conservan. Si solo quieres esconderla un tiempo, desactívala."
              onDelete={async () => {
                const result = await deleteBox(initial.id!);
                if (!result.ok) return result.error;
                setSavedSnapshot(snapshot(form));
                router.replace("/admin/cajas");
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
              folder="cajas"
              isSaved={(url) => url === savedImage.current}
              aspect="4 / 5"
              error={errors.image}
            />
          </Card>
          <Card title="Color" description="El fondo de /regalos cuando esta caja está a la vista.">
            <div role="radiogroup" aria-label="Color de la caja" className="flex flex-wrap gap-2">
              {(Object.entries(BOX_TINTS) as [BoxTint, (typeof BOX_TINTS)[BoxTint]][]).map(([key, t]) => {
                const on = form.tint === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("tint", key)}
                    className={`flex h-10 items-center gap-2 rounded-full border pl-1.5 pr-3.5 text-[13px] font-medium transition-colors ${
                      on ? "border-tinta" : "border-cordel/60 hover:border-tinta"
                    }`}
                  >
                    <span aria-hidden className={`size-7 rounded-full border ${on ? "border-tinta" : "border-black/10"}`} style={{ backgroundColor: t.color }} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </Card>
          <Card title="Visibilidad">
            <Toggle checked={form.isActive} onChange={(v) => set("isActive", v)} label="Activa" hint="Se ve en /regalos y en la portada." />
            <Toggle checked={form.isOffer} onChange={(v) => set("isOffer", v)} label="Oferta" hint="Pone la etiqueta «Oferta» en la foto. El precio no cambia." />
            <Toggle
              checked={form.personalizationEnabled}
              onChange={(v) => set("personalizationEnabled", v)}
              label="Personalizable"
              hint="Avisa de que se puede personalizar (foto, carta, canción). De momento solo es un aviso."
            />
          </Card>
        </div>
      </div>
    </div>
  );
}

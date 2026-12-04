"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { deletePackaging, movePackaging, saveExtras, savePackaging, type ExtraInput, type PackagingInput } from "@/app/admin/regalos/actions";
import type { GiftExtra } from "@/lib/gift";
import { PhotoField } from "./PhotoField";
import { buttonClass, Card, Field, inputClass, PriceInput, Switch, Toggle } from "./ui";

// «Crea tu regalo» en el admin: el packaging (siempre se elige uno; su precio
// se suma al de los productos) y los extras opcionales con su precio.

export interface AdminPackaging {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isActive: boolean;
}

const euros = (n: number) => (n ? String(n).replace(".", ",") : "0");

export function GiftSettings({ packagings, extras }: { packagings: AdminPackaging[]; extras: GiftExtra[] }) {
  const [adding, setAdding] = useState(false);
  return (
    <div className="grid gap-8 pb-16">
      <header className="pt-8">
        <h1 className="text-[26px] font-semibold">Crea tu regalo</h1>
        <p className="max-w-[70ch] text-[14px] text-tinta-suave">
          Lo que puede añadir quien prepara su propio regalo en la web, además de los productos (que salen solos de la tienda: como mucho uno de cada
          categoría).
        </p>
      </header>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold">Packaging</h2>
            <p className="text-[13px] text-tinta-suave">El regalo siempre va en caja: se elige uno, y el primero sale marcado. Su precio se suma al de los productos.</p>
          </div>
          {!adding && (
            <button type="button" onClick={() => setAdding(true)} className={buttonClass.secondary}>
              <Plus aria-hidden className="size-4" /> Añadir packaging
            </button>
          )}
        </div>
        {adding && <PackagingCard onDone={() => setAdding(false)} />}
        <div className="grid gap-4 lg:grid-cols-2">
          {packagings.map((p, i) => (
            <PackagingCard key={p.id} packaging={p} first={i === 0} last={i === packagings.length - 1} />
          ))}
        </div>
      </section>

      <ExtrasCard extras={extras} />
    </div>
  );
}

function PackagingCard({ packaging, first, last, onDone }: { packaging?: AdminPackaging; first?: boolean; last?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState<PackagingInput>({
    id: packaging?.id,
    name: packaging?.name ?? "",
    description: packaging?.description ?? "",
    price: packaging ? euros(packaging.price) : "",
    imageUrl: packaging?.imageUrl ?? null,
    isActive: packaging?.isActive ?? true,
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const set = <K extends keyof PackagingInput>(k: K, v: PackagingInput[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  };

  const save = () =>
    start(async () => {
      const r = await savePackaging(form);
      if (!r.ok) return setError(r.error);
      setError(null);
      setSaved(true);
      onDone?.();
      router.refresh();
    });

  return (
    <Card title={packaging ? packaging.name : "Packaging nuevo"} className={packaging && !packaging.isActive ? "opacity-70" : ""}>
      <div className="grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
        <PhotoField value={form.imageUrl} onChange={(url) => set("imageUrl", url)} folder="cajas" aspect="4 / 3" />
        <div className="grid content-start gap-4">
          <Field label="Nombre">{(id) => <input id={id} className={inputClass} value={form.name} maxLength={60} onChange={(e) => set("name", e.target.value)} />}</Field>
          <Field label="Qué lleva" optional>
            {(id) => (
              <input id={id} className={inputClass} value={form.description} maxLength={240} placeholder="Caja con lazo y relleno." onChange={(e) => set("description", e.target.value)} />
            )}
          </Field>
          <Field label="Se suma al precio" hint="Lo que cuesta este packaging además de los productos. 0 = incluido.">
            {(id, d) => <PriceInput id={id} describedBy={d} value={form.price} onChange={(v) => set("price", v)} placeholder="0" />}
          </Field>
          <Toggle label="Se ofrece" hint="Si lo apagas, no sale en la web." checked={form.isActive} onChange={(v) => set("isActive", v)} />
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-[10px] bg-delicias/35 px-3 py-2 text-[13px] text-[#7a3326]">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={save} disabled={pending} className={buttonClass.primary}>
          {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : saved ? <Check aria-hidden className="size-4" /> : null}
          {saved ? "Guardado" : "Guardar"}
        </button>
        {packaging ? (
          <>
            <button type="button" aria-label="Subir" disabled={first || pending} onClick={() => start(async () => void (await movePackaging(packaging.id, -1), router.refresh()))} className={buttonClass.ghost}>
              <ArrowUp aria-hidden className="size-4" />
            </button>
            <button type="button" aria-label="Bajar" disabled={last || pending} onClick={() => start(async () => void (await movePackaging(packaging.id, 1), router.refresh()))} className={buttonClass.ghost}>
              <ArrowDown aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (!window.confirm(`¿Borrar el packaging «${packaging.name}»?`)) return;
                start(async () => {
                  const r = await deletePackaging(packaging.id);
                  if (!r.ok) setError(r.error);
                  else router.refresh();
                });
              }}
              className={`${buttonClass.ghost} ml-auto`}
            >
              <Trash2 aria-hidden className="size-4" /> Borrar
            </button>
          </>
        ) : (
          <button type="button" onClick={onDone} className={buttonClass.ghost}>
            Cancelar
          </button>
        )}
      </div>
    </Card>
  );
}

const EXTRA_HINTS: Record<string, string> = {
  dedicatoria: "El cliente escribe el texto (hasta 300 caracteres) y sale en el pedido.",
  foto: "El cliente sube la foto (el original, sin comprimir) y la descargas desde el pedido.",
  qr: "Aún no está definido cómo se hace: apagado, sale como «Próximamente» y no se puede elegir.",
};

function ExtrasCard({ extras }: { extras: GiftExtra[] }) {
  const router = useRouter();
  const [rows, setRows] = useState<ExtraInput[]>(extras.map((e) => ({ key: e.key, name: e.name, description: e.description ?? "", price: euros(e.price), enabled: e.enabled })));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const set = (i: number, patch: Partial<ExtraInput>) => {
    setRows((r) => r.map((row, k) => (k === i ? { ...row, ...patch } : row)));
    setSaved(false);
  };

  return (
    <Card
      title="Extras para personalizar"
      description="Opcionales: el cliente puede añadir uno, varios o ninguno, en «Crea tu regalo» y en las cajas personalizables (Love & Chill). Su precio se suma al del regalo."
    >
      <div className="grid gap-4">
        {rows.map((row, i) => (
          <div key={row.key} className="grid gap-4 rounded-[12px] border border-cordel/40 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto_auto] md:items-start">
            <Field label="Nombre">{(id) => <input id={id} className={inputClass} value={row.name} maxLength={60} onChange={(e) => set(i, { name: e.target.value })} />}</Field>
            <Field label="Explicación" hint={EXTRA_HINTS[row.key]}>
              {(id, d) => <input id={id} aria-describedby={d} className={inputClass} value={row.description} maxLength={240} onChange={(e) => set(i, { description: e.target.value })} />}
            </Field>
            <Field label="Precio">{(id) => <PriceInput id={id} value={row.price} onChange={(v) => set(i, { price: v })} placeholder="0" />}</Field>
            <div className="grid gap-1.5">
              <span className="text-[13px] font-medium">Se ofrece</span>
              <div className="flex h-11 items-center">
                <Switch checked={row.enabled} onChange={(v) => set(i, { enabled: v })} label={`Ofrecer ${row.name}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
      {error && (
        <p role="alert" className="rounded-[10px] bg-delicias/35 px-3 py-2 text-[13px] text-[#7a3326]">
          {error}
        </p>
      )}
      <div>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await saveExtras(rows);
              if (!r.ok) return setError(r.error);
              setError(null);
              setSaved(true);
              router.refresh();
            })
          }
          className={buttonClass.primary}
        >
          {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : saved ? <Check aria-hidden className="size-4" /> : null}
          {saved ? "Guardado" : "Guardar extras"}
        </button>
      </div>
    </Card>
  );
}

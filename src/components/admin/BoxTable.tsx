"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronRight, Gift, Plus, TriangleAlert } from "lucide-react";
import { BOX_TINTS, type BoxTint } from "@/lib/catalog";
import { formatEuros } from "@/lib/format";
import { viaServer } from "@/lib/upload-photo";
import { moveBox, setBoxFlag } from "@/app/admin/actions";
import { Badge, buttonClass, Switch } from "./ui";

// Listado de cajas en el orden de /regalos: activar/desactivar, oferta y
// ordenar sin entrar en cada una.

export interface AdminBoxRow {
  id: string;
  name: string;
  occasion: string | null;
  price: number | null;
  stock: number;
  allowBackorder: boolean;
  isOffer: boolean;
  isActive: boolean;
  imageUrl: string | null;
  tint: BoxTint;
  components: number;
  choices: number;
}

type Op = { type: "flag"; id: string; flag: "isActive" | "isOffer"; value: boolean } | { type: "move"; id: string; direction: -1 | 1 };

function apply(rows: AdminBoxRow[], op: Op): AdminBoxRow[] {
  if (op.type === "flag") return rows.map((r) => (r.id === op.id ? { ...r, [op.flag]: op.value } : r));
  const i = rows.findIndex((r) => r.id === op.id);
  const j = i + op.direction;
  if (i === -1 || j < 0 || j >= rows.length) return rows;
  const next = [...rows];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function BoxTable({ boxes }: { boxes: AdminBoxRow[] }) {
  const router = useRouter();
  const [rows, addOp] = useOptimistic(boxes, apply);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (op: Op, action: () => Promise<{ ok: boolean; error?: string }>) =>
    startTransition(async () => {
      setError(null);
      addOp(op);
      const result = await action();
      if (!result.ok) setError(result.error ?? "No se ha podido guardar.");
    });

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-8">
        <div>
          <h1 className="text-[26px] font-semibold">Cajas</h1>
          <p className="text-[14px] text-tinta-suave">
            {boxes.length} en total · {boxes.filter((b) => b.isActive).length} en la web. Se muestran en /regalos en este orden.
          </p>
        </div>
        <Link href="/admin/cajas/nueva" className={buttonClass.primary}>
          <Plus aria-hidden className="size-4" />
          Nueva caja
        </Link>
      </header>

      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-[10px] bg-delicias/35 px-4 py-3 text-[14px] text-[#7a3326]">
          <TriangleAlert aria-hidden className="size-4" /> {error}
        </p>
      )}

      <section className="overflow-hidden rounded-[16px] border border-cordel/40 bg-white">
        {rows.length === 0 ? (
          <div className="grid justify-items-center gap-3 px-5 py-12 text-center">
            <Gift aria-hidden strokeWidth={1.25} className="size-8 text-tinta-suave" />
            <p className="text-[14px] text-tinta-suave">Todavía no hay cajas.</p>
            <Link href="/admin/cajas/nueva" className={buttonClass.secondary}>
              Crear la primera
            </Link>
          </div>
        ) : (
          <ul>
            <li aria-hidden className="hidden grid-cols-[64px_minmax(0,1fr)_110px_170px_100px_64px_64px_88px_20px] items-center gap-4 border-b border-cordel/20 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.06em] text-tinta-suave md:grid">
              <span />
              <span>Caja</span>
              <span className="text-right">Precio</span>
              <span>Disponibilidad</span>
              <span>Contenido</span>
              <span className="text-center">Oferta</span>
              <span className="text-center">Activa</span>
              <span className="text-center">Orden</span>
              <span />
            </li>
            {rows.map((b, i) => {
              const href = `/admin/cajas/${b.id}`;
              return (
                <li
                  key={b.id}
                  onClick={() => router.push(href)}
                  className={`grid cursor-pointer grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 border-b border-cordel/20 px-5 py-3 transition-colors last:border-0 hover:bg-papel md:grid-cols-[64px_minmax(0,1fr)_110px_170px_100px_64px_64px_88px_20px] ${
                    b.isActive ? "" : "text-tinta-suave"
                  }`}
                >
                  <span
                    style={{ backgroundColor: BOX_TINTS[b.tint].color }}
                    className={`relative grid h-20 w-16 place-items-center overflow-hidden rounded-[8px] ${b.isActive ? "" : "opacity-50"}`}
                  >
                    {b.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- miniatura por el optimizador
                      <img src={viaServer(b.imageUrl)} alt="" className="size-full object-cover" />
                    ) : (
                      <Gift aria-hidden strokeWidth={1.25} className="size-5 text-tinta/40" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <Link href={href} onClick={(e) => e.stopPropagation()} className="block truncate text-[15px] font-medium hover:underline">
                      {b.name}
                    </Link>
                    <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-tinta-suave">
                      {b.occasion && <span>{b.occasion}</span>}
                      <span>Color {BOX_TINTS[b.tint].label.toLowerCase()}</span>
                      {!b.isActive && <span>Desactivada</span>}
                    </span>
                  </span>
                  <span className="cifra hidden text-right text-[15px] md:block">
                    {b.price === null ? <span className="text-[13px] text-tinta-suave">Sin precio</span> : formatEuros(b.price)}
                  </span>
                  <span className="hidden md:block">
                    {b.stock > 0 ? (
                      <Badge tone="soft">{b.stock} en stock</Badge>
                    ) : b.allowBackorder ? (
                      <Badge tone="neutral">Por encargo</Badge>
                    ) : (
                      <Badge tone="warn">Agotada</Badge>
                    )}
                  </span>
                  <span className="hidden text-[13px] text-tinta-suave md:block">
                    {b.components === 0 ? "Vacía" : `${b.components} cosas`}
                    {b.choices > 0 && <span className="block">{b.choices} a elegir</span>}
                  </span>
                  <span className="hidden justify-center md:flex">
                    <Switch
                      checked={b.isOffer}
                      label={`Oferta: ${b.name}`}
                      onChange={(v) => run({ type: "flag", id: b.id, flag: "isOffer", value: v }, () => setBoxFlag(b.id, "isOffer", v))}
                    />
                  </span>
                  <span className="hidden justify-center md:flex">
                    <Switch
                      checked={b.isActive}
                      label={`Activa: ${b.name}`}
                      onChange={(v) => run({ type: "flag", id: b.id, flag: "isActive", value: v }, () => setBoxFlag(b.id, "isActive", v))}
                    />
                  </span>
                  <span className="hidden justify-center md:flex" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      aria-label={`Subir ${b.name}`}
                      disabled={i === 0}
                      onClick={() => run({ type: "move", id: b.id, direction: -1 }, () => moveBox(b.id, -1))}
                      className={`${buttonClass.ghost} size-9 px-0`}
                    >
                      <ArrowUp aria-hidden className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Bajar ${b.name}`}
                      disabled={i === rows.length - 1}
                      onClick={() => run({ type: "move", id: b.id, direction: 1 }, () => moveBox(b.id, 1))}
                      className={`${buttonClass.ghost} size-9 px-0`}
                    >
                      <ArrowDown aria-hidden className="size-4" />
                    </button>
                  </span>
                  <ChevronRight aria-hidden className="size-4 text-tinta-suave" />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

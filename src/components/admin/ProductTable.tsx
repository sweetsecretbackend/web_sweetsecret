"use client";

import Link from "next/link";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronRight, ImageOff, Plus, Search, TriangleAlert } from "lucide-react";
import { formatEuros } from "@/lib/format";
import type { Category } from "@/lib/types";
import { viaServer } from "@/lib/upload-photo";
import { moveProduct, setProductFlag } from "@/app/admin/actions";
import { Badge, buttonClass, inputClass, Switch } from "./ui";

// Listado de productos por categoría (en el orden de la tienda): buscar,
// filtrar, activar/desactivar, marcar oferta y ordenar sin entrar en cada uno.

export interface AdminProductRow {
  id: string;
  name: string;
  tag: string | null;
  /** id de la categoría */
  category: string;
  price: number;
  stock: number;
  isOffer: boolean;
  isActive: boolean;
  imageUrl: string | null;
  variants: number;
}

type Op = { type: "flag"; id: string; flag: "isActive" | "isOffer"; value: boolean } | { type: "move"; id: string; direction: -1 | 1 };

function apply(rows: AdminProductRow[], op: Op): AdminProductRow[] {
  if (op.type === "flag") return rows.map((r) => (r.id === op.id ? { ...r, [op.flag]: op.value } : r));
  const row = rows.find((r) => r.id === op.id);
  if (!row) return rows;
  const same = rows.filter((r) => r.category === row.category);
  const i = same.indexOf(row);
  const j = i + op.direction;
  if (j < 0 || j >= same.length) return rows;
  [same[i], same[j]] = [same[j], same[i]];
  return [...rows.filter((r) => r.category !== row.category), ...same];
}

export function ProductTable({ products, categories }: { products: AdminProductRow[]; categories: Category[] }) {
  const router = useRouter();
  const [rows, addOp] = useOptimistic(products, apply);
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("todas");
  const [error, setError] = useState<string | null>(null);

  const run = (op: Op, action: () => Promise<{ ok: boolean; error?: string }>) =>
    startTransition(async () => {
      setError(null);
      addOp(op);
      const result = await action();
      if (!result.ok) setError(result.error ?? "No se ha podido guardar.");
    });

  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () =>
      categories
        .filter((c) => category === "todas" || c.id === category)
        .map((c) => ({
          ...c,
          rows: rows.filter((r) => r.category === c.id && (!q || `${r.name} ${r.tag ?? ""}`.toLowerCase().includes(q))),
          total: rows.filter((r) => r.category === c.id).length,
        })),
    [rows, categories, category, q],
  );

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-8">
        <div>
          <h1 className="text-[26px] font-semibold">Productos</h1>
          <p className="text-[14px] text-tinta-suave">
            {products.length} en total · {products.filter((p) => p.isActive).length} a la venta · {products.filter((p) => p.stock === 0).length} sin stock
          </p>
        </div>
        <Link
          href={category === "todas" ? "/admin/productos/nuevo" : `/admin/productos/nuevo?categoria=${categories.find((c) => c.id === category)?.slug ?? ""}`}
          className={buttonClass.primary}
        >
          <Plus aria-hidden className="size-4" />
          Nuevo producto
        </Link>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-tinta-suave" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre o etiqueta"
            aria-label="Buscar productos"
            className={`${inputClass} pl-10`}
          />
        </div>
        <div role="tablist" aria-label="Categoría" className="flex flex-wrap gap-1.5">
          {[{ id: "todas", name: "Todas" }, ...categories].map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={category === c.id}
              onClick={() => setCategory(c.id)}
              className={`h-9 rounded-full px-4 text-[13px] font-medium transition-colors ${
                category === c.id ? "bg-tinta text-papel" : "border border-cordel/70 bg-white hover:border-tinta"
              }`}
            >
              {c.name}
            </button>
          ))}
          <Link href="/admin/categorias" className={`${buttonClass.ghost} h-9`}>
            Gestionar categorías
          </Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-2 rounded-[10px] bg-delicias/35 px-4 py-3 text-[14px] text-[#7a3326]">
          <TriangleAlert aria-hidden className="size-4" /> {error}
        </p>
      )}

      {groups.map((g) => (
        <section key={g.id} aria-labelledby={`grupo-${g.slug}`} className="overflow-hidden rounded-[16px] border border-cordel/40 bg-white">
          <header className="flex items-center justify-between gap-4 border-b border-cordel/30 bg-crema/50 px-5 py-3">
            <h2 id={`grupo-${g.slug}`} className="flex items-center gap-2 text-[15px] font-semibold">
              <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: g.color }} />
              {g.name}
              <span className="text-[13px] font-normal text-tinta-suave">{g.total}</span>
            </h2>
            <Link href={`/admin/productos/nuevo?categoria=${g.slug}`} className={buttonClass.ghost}>
              <Plus aria-hidden className="size-4" />
              Añadir
            </Link>
          </header>

          {g.rows.length === 0 ? (
            <p className="px-5 py-6 text-[14px] text-tinta-suave">{q ? "Ningún producto coincide con la búsqueda." : "Todavía no hay productos en esta categoría."}</p>
          ) : (
            <ul>
              <li aria-hidden className="hidden grid-cols-[56px_minmax(0,1fr)_96px_120px_64px_64px_88px_20px] items-center gap-4 border-b border-cordel/20 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.06em] text-tinta-suave md:grid">
                <span />
                <span>Producto</span>
                <span className="text-right">Precio</span>
                <span>Stock</span>
                <span className="text-center">Oferta</span>
                <span className="text-center">Activo</span>
                <span className="text-center">Orden</span>
                <span />
              </li>
              {g.rows.map((p, i) => {
                const href = `/admin/productos/${p.id}`;
                return (
                  <li
                    key={p.id}
                    onClick={() => router.push(href)}
                    className={`grid cursor-pointer grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 border-b border-cordel/20 px-5 py-3 transition-colors last:border-0 hover:bg-papel md:grid-cols-[56px_minmax(0,1fr)_96px_120px_64px_64px_88px_20px] ${
                      p.isActive ? "" : "text-tinta-suave"
                    }`}
                  >
                    <span className={`relative grid size-14 place-items-center overflow-hidden rounded-[8px] bg-crema ${p.isActive ? "" : "opacity-50"}`}>
                      {p.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- miniatura por el optimizador
                        <img src={viaServer(p.imageUrl)} alt="" className="size-full object-cover" />
                      ) : (
                        <ImageOff aria-hidden strokeWidth={1.25} className="size-5 text-tinta-suave" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <Link href={href} onClick={(e) => e.stopPropagation()} className="block truncate text-[15px] font-medium hover:underline">
                        {p.name}
                      </Link>
                      <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-tinta-suave">
                        {p.tag && <span>{p.tag}</span>}
                        {p.variants > 0 && <span>{p.variants === 1 ? "1 variante" : `${p.variants} variantes`}</span>}
                        {!p.isActive && <span>Desactivado</span>}
                        <span className="md:hidden">· {formatEuros(p.price)}</span>
                      </span>
                    </span>
                    <span className="cifra hidden text-right text-[15px] md:block">{formatEuros(p.price)}</span>
                    <span className="hidden md:block">{p.stock === 0 ? <Badge tone="warn">Sin stock</Badge> : <Badge tone="soft">{p.stock} uds.</Badge>}</span>
                    <span className="hidden justify-center md:flex">
                      <Switch
                        checked={p.isOffer}
                        label={`Oferta: ${p.name}`}
                        onChange={(v) => run({ type: "flag", id: p.id, flag: "isOffer", value: v }, () => setProductFlag(p.id, "isOffer", v))}
                      />
                    </span>
                    <span className="hidden justify-center md:flex">
                      <Switch
                        checked={p.isActive}
                        label={`Activo: ${p.name}`}
                        onChange={(v) => run({ type: "flag", id: p.id, flag: "isActive", value: v }, () => setProductFlag(p.id, "isActive", v))}
                      />
                    </span>
                    <span className="hidden justify-center md:flex" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        aria-label={`Subir ${p.name}`}
                        disabled={!!q || i === 0}
                        onClick={() => run({ type: "move", id: p.id, direction: -1 }, () => moveProduct(p.id, -1))}
                        className={`${buttonClass.ghost} size-9 px-0`}
                      >
                        <ArrowUp aria-hidden className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Bajar ${p.name}`}
                        disabled={!!q || i === g.rows.length - 1}
                        onClick={() => run({ type: "move", id: p.id, direction: 1 }, () => moveProduct(p.id, 1))}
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
      ))}
    </div>
  );
}

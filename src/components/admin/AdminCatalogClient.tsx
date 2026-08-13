"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import type { Product } from "@/lib/types";
import { deleteProduct } from "@/app/admin/actions";
import { ProductDrawer } from "./ProductDrawer";

interface AdminCatalogClientProps {
  products: Product[];
  error: string | null;
  categories: string[];
  stats: { totalProducts: number; totalCategories: number; totalStock: number };
  filters: { q: string; category: string; status: string };
  pagination: {
    page: number;
    totalPages: number;
    rangeStart: number;
    rangeEnd: number;
    total: number;
  };
}

export function AdminCatalogClient({
  products,
  error,
  categories,
  stats,
  filters,
  pagination,
}: AdminCatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearchChange = (value: string) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => updateParams({ q: value }), 350);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  const openCreate = () => {
    setEditingProduct(null);
    setDrawerOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setDrawerOpen(true);
  };

  const handleDelete = (product: Product) => {
    if (!confirm(`¿Eliminar "${product.name}"?`)) return;
    setDeleteError(null);
    startTransition(async () => {
      try {
        await deleteProduct(product.id);
      } catch (err) {
        setDeleteError(err instanceof Error ? err.message : "Error al eliminar.");
      }
    });
  };

  return (
    <div>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Productos"
          value={stats.totalProducts}
          icon={
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 8.5 12 4l8 4.5M4 8.5v9L12 22l8-4.5v-9M4 8.5 12 13m0 9v-9m0-9 8 4.5" />
          }
        />
        <StatCard
          label="Categorías"
          value={stats.totalCategories}
          icon={
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 12.5 12.5 20.25a1.5 1.5 0 0 1-2.12 0l-6.63-6.63a1.5 1.5 0 0 1 0-2.12L11.5 3.75H18.5a1.75 1.75 0 0 1 1.75 1.75v7ZM15.5 8.25h.01" />
          }
        />
        <StatCard
          label="En stock"
          value={stats.totalStock}
          icon={
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 8.25 12 3.75l8.25 4.5v7.5L12 20.25l-8.25-4.5v-7.5ZM3.75 8.25 12 12.75m0 7.5v-7.5m0-7.5 8.25 4.5" />
          }
        />
      </div>

      <div className="mt-6 rounded-2xl border border-[#e4dbd3] bg-[#fffefa]">
        <div className="flex flex-col gap-3 border-b border-[#eee7df] p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a99486]">
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-3-3" />
            </svg>
            <input
              type="text"
              defaultValue={filters.q}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Buscar producto..."
              className="w-full rounded-lg border border-[#dbcfc5] bg-white py-2.5 pl-9 pr-3 text-sm text-[#40382d] outline-none focus:border-[#d99188]"
            />
          </div>

          <SelectFilter
            value={filters.category}
            onChange={(v) => updateParams({ category: v })}
            placeholder="Todas las categorías"
            options={categories.map((c) => ({ value: c, label: c }))}
          />

          <SelectFilter
            value={filters.status}
            onChange={(v) => updateParams({ status: v })}
            placeholder="Estado: Todos"
            options={[
              { value: "published", label: "Publicado" },
              { value: "draft", label: "Borrador" },
            ]}
          />

          <button
            type="button"
            onClick={openCreate}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#d99188] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c97e74]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
              <path strokeLinecap="round" d="M12 5v14M5 12h14" />
            </svg>
            Añadir producto
          </button>
        </div>

        {error && (
          <p className="m-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {deleteError && (
          <p className="m-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {deleteError}
          </p>
        )}

        {products.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#8a7a6a]">
            No se encontraron productos.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-[#a99486]">
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 font-medium">Precio</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee7df]">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="flex items-center gap-3 px-4 py-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#f5ede3]">
                        {product.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-[#40382d]">{product.name}</p>
                        <p className="text-xs text-[#a99486]">
                          #{product.id.slice(0, 8).toUpperCase()}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#514539]">
                      {product.category || "—"}
                    </td>
                    <td className="px-4 py-3 text-[#40382d]">
                      {product.price.toFixed(2)} €
                    </td>
                    <td className="px-4 py-3 text-[#40382d]">{product.stock}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          product.isActive
                            ? "bg-[#dcecdc] text-[#3f6b45]"
                            : "bg-[#f0e6da] text-[#8a7355]"
                        }`}
                      >
                        {product.isActive ? "Publicado" : "Borrador"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Editar ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfd4cb] text-[#514539] transition hover:bg-[#faf3ee]"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-4 w-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.5 4.5 3 3L8 19H5v-3L16.5 4.5Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          disabled={isPending}
                          aria-label={`Eliminar ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#f0d0c8] text-[#b9645a] transition hover:bg-[#fdf0ee] disabled:opacity-50"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-4 w-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7m-8 0 .8 12a1 1 0 0 0 1 .9h5.4a1 1 0 0 0 1-.9L17.5 7" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#eee7df] p-4 text-sm text-[#8a7a6a] sm:flex-row">
          <span>
            {pagination.total === 0
              ? "Mostrando 0 productos"
              : `Mostrando ${pagination.rangeStart} a ${pagination.rangeEnd} de ${pagination.total} productos`}
          </span>

          {pagination.totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfd4cb] text-[#514539] transition hover:bg-[#faf3ee] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página anterior"
              >
                ‹
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                (p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm transition ${
                      p === pagination.page
                        ? "bg-[#d99188] font-medium text-white"
                        : "border border-[#dfd4cb] text-[#514539] hover:bg-[#faf3ee]"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfd4cb] text-[#514539] transition hover:bg-[#faf3ee] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página siguiente"
              >
                ›
              </button>
            </div>
          )}
        </div>
      </div>

      <ProductDrawer
        key={editingProduct?.id ?? "create"}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        categories={categories}
        product={editingProduct}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[#e4dbd3] bg-[#fffefa] p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0d5c7] text-[#a15a3d]">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
          {icon}
        </svg>
      </div>
      <div>
        <p className="text-2xl font-semibold text-[#40382d]">{value}</p>
        <p className="text-sm text-[#8a7a6a]">{label}</p>
      </div>
    </div>
  );
}

function SelectFilter({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-lg border border-[#dbcfc5] bg-white py-2.5 pl-4 pr-9 text-sm text-[#514539] outline-none focus:border-[#d99188]"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a7a6a]">
        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

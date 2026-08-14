"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import type { Product } from "@/lib/types";
import { createProduct, updateProduct } from "@/app/admin/actions";

const NEW_CATEGORY = "__new__";

interface ProductDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  product: Product | null;
}

export function ProductDrawer({
  isOpen,
  onClose,
  categories,
  product,
}: ProductDrawerProps) {
  const isEditing = !!product;
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    product?.imageUrl ?? null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [categorySelect, setCategorySelect] = useState(
    product?.category && categories.includes(product.category)
      ? product.category
      : product?.category
        ? NEW_CATEGORY
        : "",
  );

  const setFile = (file: File) => {
    if (!fileInputRef.current) return;
    const dt = new DataTransfer();
    dt.items.add(file);
    fileInputRef.current.files = dt.files;
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) setFile(file);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        if (isEditing) {
          await updateProduct(product.id, formData);
        } else {
          await createProduct(formData);
        }
        formRef.current?.reset();
        setImagePreview(null);
        setCategorySelect("");
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al guardar.");
      }
    });
  };

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? "Editar producto" : "Añadir producto"}
        className={`fixed right-0 top-0 z-50 flex h-full w-full flex-col overflow-y-auto bg-[#fffefa] shadow-[0_8px_30px_rgba(80,60,40,0.15)] transition-transform duration-300 sm:w-[440px] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between border-b border-[#e7dfd8] px-6 py-5">
          <div>
            <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#40382d]">
              {isEditing ? "Editar producto" : "Añadir producto"}
            </h2>
            <p className="mt-1 text-sm text-[#8a7a6a]">
              {isEditing
                ? "Modifica la información del producto."
                : "Completa la información para crear un nuevo producto."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#7c7168] transition hover:bg-[#faf3ee]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-5 px-6 py-5"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-[#40382d]">
              Imagen del producto
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
                isDragging
                  ? "border-[#d99188] bg-[#faf3ee]"
                  : "border-[#dfd4cb] bg-[#fdfaf6]"
              }`}
            >
              {imagePreview ? (
                <div className="relative h-24 w-24 overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Vista previa"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-8 w-8 text-[#a99486]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16.5V6.75A1.75 1.75 0 0 1 5.75 5h12.5A1.75 1.75 0 0 1 20 6.75v10.5M4 16.5A1.75 1.75 0 0 0 5.75 18h12.5A1.75 1.75 0 0 0 20 16.5M4 16.5l4.5-5 3 3 3.5-4.5L20 16.5" />
                </svg>
              )}
              <p className="text-sm text-[#514539]">
                {imagePreview ? "Cambiar imagen" : "Arrastra tu imagen aquí"}
              </p>
              {!imagePreview && (
                <>
                  <p className="text-xs text-[#a99486]">o haz clic para seleccionar</p>
                  <p className="text-xs text-[#c9bcae]">Recomendado: 1200x1200px</p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              name="image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImagePreview(URL.createObjectURL(file));
              }}
            />
          </div>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-[#40382d]">
              Nombre del producto <span className="text-[#d99188]">*</span>
            </span>
            <input
              name="name"
              required
              defaultValue={product?.name}
              placeholder="Ej. Lazo de lino"
              className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-[#40382d]">
              Descripción{" "}
              <span className="text-[#a99486]">(opcional)</span>
            </span>
            <textarea
              name="description"
              defaultValue={product?.description ?? ""}
              placeholder="Describe tu producto..."
              rows={3}
              className="resize-none rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-[#40382d]">
              Nota <span className="text-[#a99486]">(opcional)</span>
            </span>
            <p className="text-xs text-[#a99486]">
              Frase corta que aparece en una etiqueta al pasar el cursor
              sobre el producto en el catálogo. Ej. &quot;para mimarte cada
              día&quot;.
            </p>
            <textarea
              name="note"
              defaultValue={product?.note ?? ""}
              placeholder="para mimarte cada día"
              rows={2}
              maxLength={80}
              className="resize-none rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-[#40382d]">
                Categoría <span className="text-[#d99188]">*</span>
              </span>
              <select
                name="category"
                required
                value={categorySelect}
                onChange={(e) => setCategorySelect(e.target.value)}
                className="rounded-lg border border-[#dfd4cb] bg-white px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              >
                <option value="" disabled>
                  Seleccionar categoría
                </option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value={NEW_CATEGORY}>+ Nueva categoría</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-[#40382d]">Estado</span>
              <select
                name="status"
                defaultValue={
                  product ? (product.isActive ? "published" : "draft") : "published"
                }
                className="rounded-lg border border-[#dfd4cb] bg-white px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              >
                <option value="published">Publicado</option>
                <option value="draft">Borrador</option>
              </select>
            </label>
          </div>

          {categorySelect === NEW_CATEGORY && (
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-[#40382d]">Nombre de la nueva categoría</span>
              <input
                name="newCategory"
                required
                placeholder="Ej. Accesorios"
                className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              />
            </label>
          )}

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-[#40382d]">
                Precio <span className="text-[#d99188]">*</span>
              </span>
              <div className="relative">
                <input
                  name="price"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  defaultValue={product?.price}
                  placeholder="0,00"
                  className="w-full rounded-lg border border-[#dfd4cb] px-3 py-2.5 pr-8 text-[#40382d] outline-none focus:border-[#d99188]"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#a99486]">
                  €
                </span>
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-[#40382d]">
                Stock <span className="text-[#d99188]">*</span>
              </span>
              <input
                name="stock"
                type="number"
                min={0}
                required
                defaultValue={product?.stock}
                placeholder="0"
                className="rounded-lg border border-[#dfd4cb] px-3 py-2.5 text-[#40382d] outline-none focus:border-[#d99188]"
              />
            </label>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-auto flex gap-3 border-t border-[#e7dfd8] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-[#dfd4cb] bg-white py-2.5 text-sm text-[#514539] transition hover:bg-[#faf3ee]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-lg bg-[#d99188] py-2.5 text-sm font-semibold text-white transition hover:bg-[#c97e74] disabled:opacity-50"
            >
              {isPending ? "Guardando..." : "Guardar producto"}
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}

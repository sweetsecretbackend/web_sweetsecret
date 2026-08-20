"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import type { BoxTypeDetail, BoxSlot } from "@/lib/types";
import { OptionCarousel } from "./OptionCarousel";

// Slots with a dedicated photo carousel instead of the plain option grid.
const CAROUSEL_SLOTS = new Set(["Joya", "Dulce"]);

export function BoxConfigurator({ box }: { box: BoxTypeDetail }) {
  const { addItem, openCart } = useCart();

  // selections[slotId] = array of chosen ingredient ids (length 0 or 1 for
  // single-select slots, any length for multi-select ones).
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [justAdded, setJustAdded] = useState(false);

  const chosenBySlot = useMemo(() => {
    return box.slots.map((slot) => {
      const chosenIds = selections[slot.id] ?? [];
      return {
        slot,
        options: chosenIds
          .map((id) => slot.options.find((o) => o.id === id))
          .filter((o): o is BoxSlot["options"][number] => !!o),
      };
    });
  }, [box.slots, selections]);

  const missingRequired = chosenBySlot.some(
    ({ slot, options }) => slot.selectionType === "SINGLE_REQUIRED" && options.length !== 1,
  );

  const extraTotal = chosenBySlot.reduce(
    (sum, { options }) => sum + options.reduce((s, o) => s + o.extraPrice, 0),
    0,
  );
  const total = box.basePrice + extraTotal;

  function toggleOption(slot: BoxSlot, ingredientId: string) {
    setJustAdded(false);
    setSelections((prev) => {
      const current = prev[slot.id] ?? [];

      if (slot.selectionType === "MULTI_OPTIONAL") {
        const next = current.includes(ingredientId)
          ? current.filter((id) => id !== ingredientId)
          : [...current, ingredientId];
        return { ...prev, [slot.id]: next };
      }

      // Single-select: clicking the already-chosen option deselects it
      // (only meaningful for SINGLE_OPTIONAL — required slots just re-pick).
      const next = current[0] === ingredientId ? [] : [ingredientId];
      return { ...prev, [slot.id]: next };
    });
  }

  // Unconditional set (never toggles off) — used by pickers like the
  // jewelry carousel where "focused" and "selected" are the same thing,
  // so re-firing with the already-chosen id must not clear it.
  function setOption(slot: BoxSlot, ingredientId: string) {
    setJustAdded(false);
    setSelections((prev) => ({ ...prev, [slot.id]: [ingredientId] }));
  }

  function handleAddToCart() {
    if (missingRequired) return;

    const flatSelections = chosenBySlot.flatMap(({ slot, options }) =>
      options.map((o) => ({
        slotId: slot.id,
        slotName: slot.name,
        ingredientId: o.id,
        ingredientName: o.name,
        extraPrice: o.extraPrice,
      })),
    );

    const id = `${box.id}:${flatSelections
      .map((s) => s.ingredientId)
      .sort()
      .join(",")}`;

    addItem({
      id,
      boxTypeId: box.id,
      boxTypeSlug: box.slug,
      name: box.name,
      imageUrl: box.imageUrl,
      unitPrice: total,
      selections: flatSelections,
    });

    setJustAdded(true);
    openCart();
  }

  return (
    <div>
      <Link href="/#colecciones" className="text-sm text-[#8a543c] underline">
        ← Volver a colecciones
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#f5ede3]">
          {box.imageUrl && (
            <Image
              src={box.imageUrl}
              alt={box.name}
              fill
              sizes="(min-width: 640px) 45vw, 100vw"
              className="object-cover"
            />
          )}
        </div>

        <div>
          {box.tagline && (
            <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-[#9b7259]">
              {box.tagline}
            </span>
          )}
          <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
            {box.name}
          </h1>
          {box.description && (
            <p className="mt-3 text-sm leading-relaxed text-[#6b5f52]">
              {box.description}
            </p>
          )}
          {box.highlight && (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-[#8a563e]">
              <span className="text-[#c97e74]">♡</span>
              {box.highlight}
            </p>
          )}

          {box.includes.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[#a99486]">
                Siempre incluye
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {box.includes.map((i) => (
                  <span
                    key={i.id}
                    className="rounded-full border border-[#e4dbd3] bg-[#faf6f1] px-3 py-1 text-xs text-[#514539]"
                  >
                    {i.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-8">
        {box.slots.map((slot) =>
          CAROUSEL_SLOTS.has(slot.name) ? (
            <div key={slot.id}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#40382d]">
                  {slot.name}
                </h2>
                <span className="text-xs text-[#a99486]">Elige 1</span>
              </div>
              {slot.description && (
                <p className="mt-1 text-sm text-[#6b5f52]">{slot.description}</p>
              )}
              <div className="mt-3">
                <OptionCarousel
                  options={slot.options}
                  label={slot.name}
                  onSelect={(ingredientId) => setOption(slot, ingredientId)}
                />
              </div>
            </div>
          ) : (
            <SlotPicker
              key={slot.id}
              slot={slot}
              chosenIds={selections[slot.id] ?? []}
              onToggle={(ingredientId) => toggleOption(slot, ingredientId)}
            />
          ),
        )}
      </div>

      <div className="sticky bottom-4 mt-10 flex flex-col gap-3 rounded-2xl border border-[#e4dbd3] bg-[#fffefa] p-5 shadow-[0_10px_30px_-15px_rgba(90,65,45,0.35)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-[#8a7a6a]">Total de tu caja</p>
          <p className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#40382d]">
            {total.toFixed(2)} €
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={missingRequired}
            className="rounded-full bg-[#40382d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#c97e74] disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            Añadir al carrito
          </button>
          {missingRequired && (
            <p className="text-xs text-[#b9645a]">
              Completa las opciones obligatorias para continuar.
            </p>
          )}
          {justAdded && !missingRequired && (
            <p className="text-xs text-[#3f6b45]">Añadida a tu carrito ✓</p>
          )}
        </div>
      </div>
    </div>
  );
}

function SlotPicker({
  slot,
  chosenIds,
  onToggle,
}: {
  slot: BoxSlot;
  chosenIds: string[];
  onToggle: (ingredientId: string) => void;
}) {
  const isMulti = slot.selectionType === "MULTI_OPTIONAL";
  const isOptional = slot.selectionType !== "SINGLE_REQUIRED";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#40382d]">
          {slot.name}
        </h2>
        <span className="text-xs text-[#a99486]">
          {isMulti ? "Elige los que quieras" : isOptional ? "Opcional" : "Elige 1"}
        </span>
      </div>
      {slot.description && (
        <p className="mt-1 text-sm text-[#6b5f52]">{slot.description}</p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {slot.options.map((option) => {
          const active = chosenIds.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onToggle(option.id)}
              className={`flex flex-col items-start gap-1 rounded-xl border px-4 py-3 text-left text-sm transition ${
                active
                  ? "border-[#c97e74] bg-[#faf3ee] text-[#40382d]"
                  : "border-[#dfd4cb] text-[#514539] hover:border-[#c97e74]"
              }`}
            >
              <span className="font-medium">{option.name}</span>
              {option.extraPrice > 0 && (
                <span className="text-xs text-[#8a563e]">
                  + {option.extraPrice.toFixed(2)} €
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

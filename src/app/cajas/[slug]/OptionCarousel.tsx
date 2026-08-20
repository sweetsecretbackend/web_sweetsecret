"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Ingredient } from "@/lib/types";

const CARD_LARGE = 150;
const CARD_SMALL = 76;
const GAP = 12;

export function OptionCarousel({
  options,
  onSelect,
  label,
}: {
  options: Ingredient[];
  onSelect: (id: string) => void;
  label: string;
}) {
  // Always starts at the leftmost option, regardless of any prior
  // selection — so nothing peeks on the left until the customer has
  // actually moved forward at least once.
  const [index, setIndex] = useState(0);
  const isFirst = index === 0;
  const isLast = index === options.length - 1;

  useEffect(() => {
    if (options.length === 0) return;
    onSelect(options[index].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, options]);

  if (options.length === 0) return null;

  function go(delta: number) {
    setIndex((i) => Math.max(0, Math.min(options.length - 1, i + delta)));
  }

  const widths = options.map((_, i) => (i === index ? CARD_LARGE : CARD_SMALL));
  const centerOffsets = widths.map((_, i) => {
    const before = widths.slice(0, i).reduce((a, b) => a + b, 0) + i * GAP;
    return before + widths[i] / 2;
  });
  const shift = centerOffsets[index];

  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <button
        type="button"
        onClick={() => go(-1)}
        disabled={isFirst}
        aria-label={`${label} anterior`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dfd4cb] text-[#514539] transition hover:border-[#c97e74] hover:text-[#c97e74] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#dfd4cb] disabled:hover:text-[#514539]"
      >
        ‹
      </button>

      <div className="relative h-[200px] flex-1 overflow-hidden">
        <div
          className="absolute top-0 flex items-start"
          style={{
            left: "50%",
            gap: `${GAP}px`,
            transform: `translateX(-${shift}px)`,
            transition: "transform 400ms ease-out",
          }}
        >
          {options.map((option, i) => {
            const focused = i === index;
            const width = widths[i];
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setIndex(i)}
                className="flex shrink-0 flex-col items-center gap-2 text-center"
                style={{ width, transition: "width 400ms ease-out" }}
              >
                <div
                  className={`relative aspect-square w-full overflow-hidden rounded-2xl border bg-[#f5ede3] transition-all duration-400 ${
                    focused
                      ? "border-[#c97e74] shadow-[0_14px_30px_-14px_rgba(90,65,45,0.45)]"
                      : "border-[#e4dbd3] opacity-70"
                  }`}
                >
                  {option.imageUrl && (
                    <Image
                      src={option.imageUrl}
                      alt={option.name}
                      fill
                      sizes={`${CARD_LARGE}px`}
                      className="object-cover"
                    />
                  )}
                </div>
                {focused && (
                  <div>
                    <p className="text-sm font-medium text-[#40382d]">{option.name}</p>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-[#c97e74]">
                      Seleccionado
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => go(1)}
        disabled={isLast}
        aria-label={`${label} siguiente`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dfd4cb] text-[#514539] transition hover:border-[#c97e74] hover:text-[#c97e74] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#dfd4cb] disabled:hover:text-[#514539]"
      >
        ›
      </button>
    </div>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface HeroItem {
  imageUrl: string;
  name: string;
  note: string | null;
  category: string | null;
}

const ROTATE_MS = 15000;
const DEFAULT_RATIO = 4 / 5;
// Clamp how far the frame can adapt to an image's real proportions, so a
// very wide or very tall photo never blows up the hero layout.
const MIN_RATIO = 0.8;
const MAX_RATIO = 1.5;

export function HeroCarousel({ items }: { items: HeroItem[] }) {
  const [index, setIndex] = useState(0);
  const [ratio, setRatio] = useState(DEFAULT_RATIO);

  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [items.length]);

  if (items.length === 0) {
    return (
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-gradient-to-br from-[#f0e8df] to-[#d9e6d8] shadow-[0_34px_60px_-30px_rgba(92,64,56,0.35)]" />
    );
  }

  const current = items[index];
  const tagText = current.note || current.name;

  return (
    <div className="relative">
      <div
        className="relative w-full overflow-hidden rounded-[28px] shadow-[0_34px_60px_-30px_rgba(92,64,56,0.35)] transition-[aspect-ratio] duration-500"
        style={{ aspectRatio: ratio }}
      >
        <Image
          key={current.imageUrl}
          src={current.imageUrl}
          alt={current.name}
          fill
          priority
          sizes="(min-width: 640px) 480px, 90vw"
          className="object-cover"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (!img.naturalWidth || !img.naturalHeight) return;
            const natural = img.naturalWidth / img.naturalHeight;
            setRatio(Math.min(MAX_RATIO, Math.max(MIN_RATIO, natural)));
          }}
        />
      </div>

      {tagText && (
        <div
          key={`tag-${current.imageUrl}`}
          className="absolute -bottom-4 -left-3 max-w-[150px] rotate-[-3deg] border border-[#e4dbd3] bg-[#fffefa] py-2.5 pl-4 pr-3 shadow-[0_20px_34px_-22px_rgba(92,64,56,0.32)] sm:-bottom-6 sm:-left-5 sm:max-w-[240px] sm:py-4 sm:pl-7 sm:pr-5"
          style={{ borderRadius: "4px 14px 14px 4px" }}
        >
          <span className="pointer-events-none absolute left-[6px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full border border-[#d99188] bg-[#fbfaf7] sm:left-[9px] sm:h-[7px] sm:w-[7px]" />
          <p className="font-[family-name:var(--font-cormorant)] text-xs italic leading-snug text-[#40382d] sm:text-base">
            &ldquo;{tagText}&rdquo;
          </p>
          <span className="mt-1 block text-[9px] uppercase tracking-wide text-[#c97e74] sm:mt-1.5 sm:text-[11px]">
            {current.category || "Sweet Secret"}
          </span>
        </div>
      )}
    </div>
  );
}

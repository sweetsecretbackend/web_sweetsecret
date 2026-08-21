"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { BoxSlot } from "@/lib/types";

export function OptionCarousel({
  slot,
  onSelect,
}: {
  slot: BoxSlot;
  onSelect: (ingredientId: string) => void;
}) {
  const options = slot.options;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (options.length === 0) return;
    onSelect(options[activeIndex].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, options]);

  if (options.length === 0) return null;

  const prev = () => setActiveIndex((i) => (i - 1 + options.length) % options.length);
  const next = () => setActiveIndex((i) => (i + 1) % options.length);
  const showSides = options.length > 1;

  return (
    <div className="w-full rounded-3xl bg-[#f4efea] p-1">
      <div className="flex flex-col gap-6 rounded-[20px] bg-[#faf9f5] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:gap-8 sm:rounded-3xl sm:p-10">
        <div className="flex shrink-0 flex-col items-center gap-4 text-center sm:w-[185px]">
          <span className="w-fit rounded-md bg-[#a89b85]/[0.13] px-3 py-1 text-xl font-semibold tracking-[1px] text-[#a89b85] sm:text-2xl">
            {slot.name}
          </span>
          {slot.description && (
            <p className="text-center text-[13px] leading-5 text-[#665e4e]">
              {slot.description}
            </p>
          )}
        </div>

        <div className="flex flex-1 items-center justify-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={prev}
            disabled={!showSides}
            aria-label={`${slot.name} anterior`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#665e4e] shadow-[0_2px_6px_rgba(0,0,0,0.05)] transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:h-9 sm:w-9"
          >
            <ChevronLeft />
          </button>

          {/* Each card keeps a stable key and only its position/scale change,
              so the browser can transition transform/opacity smoothly instead
              of the content just popping to a new spot. */}
          <div className="relative h-[140px] w-full max-w-[280px] [--carousel-gap:74px] sm:h-[210px] sm:max-w-[420px] sm:[--carousel-gap:120px]">
            {options.map((option, index) => (
              <CarouselCard
                key={option.id}
                option={option}
                offset={shortestOffset(index, activeIndex, options.length)}
                onSelect={() => setActiveIndex(index)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            disabled={!showSides}
            aria-label={`${slot.name} siguiente`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#665e4e] shadow-[0_2px_6px_rgba(0,0,0,0.05)] transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:h-9 sm:w-9"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}

// Signed distance from the active card, wrapped to the shorter side of the
// circle (e.g. the last option sits at offset -1 from the first one) so
// wraparound also slides instead of jumping the long way around.
function shortestOffset(index: number, activeIndex: number, length: number) {
  let diff = index - activeIndex;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
}

function CarouselCard({
  option,
  offset,
  onSelect,
}: {
  option: BoxSlot["options"][number];
  offset: number;
  onSelect: () => void;
}) {
  const isActive = offset === 0;
  const isNear = Math.abs(offset) <= 1;
  const scale = isActive ? 1 : isNear ? 0.62 : 0.45;

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={isActive || !isNear}
      aria-hidden={!isNear}
      tabIndex={isNear ? 0 : -1}
      className="carousel-card absolute left-1/2 top-1/2 flex flex-col items-center gap-2 sm:gap-3"
      style={{
        transform: `translate(-50%, -50%) translateX(calc(var(--carousel-gap) * ${offset})) scale(${scale})`,
        opacity: isActive ? 1 : isNear ? 0.7 : 0,
        zIndex: 20 - Math.abs(offset),
      }}
    >
      <div
        className={`relative h-[92px] w-[92px] overflow-hidden rounded-xl bg-[#f5ede3] transition-shadow duration-300 sm:h-[138px] sm:w-[138px] sm:rounded-2xl ${
          isActive
            ? "shadow-[0_8px_16px_rgba(0,0,0,0.08)] ring-4 ring-white"
            : "shadow-[0_4px_10px_rgba(0,0,0,0.06)]"
        }`}
      >
        <CrossfadeImage
          src={option.imageUrl}
          alt={option.name}
          sizes="(min-width: 640px) 138px, 92px"
        />
      </div>
      <div className="flex flex-col items-center gap-1">
        <span
          className={`w-[92px] break-words text-center text-[11px] font-semibold text-[#665e4e] sm:w-[138px] sm:text-[13px] ${
            isActive ? "" : "hidden sm:block"
          }`}
        >
          {option.name}
        </span>
        {isActive && (
          <span className="text-[9px] font-medium uppercase tracking-wider text-[#a89b85] sm:text-[10px]">
            Seleccionado
          </span>
        )}
      </div>
    </button>
  );
}

// Keeps the previous photo mounted and fully visible while the new one
// fades in on top of it, so there's never a blank/white gap between images
// (unlike remounting on `key`, which unmounts the old one instantly).
function CrossfadeImage({
  src,
  alt,
  sizes,
}: {
  src: string | null;
  alt: string;
  sizes: string;
}) {
  const [current, setCurrent] = useState(src);
  const [trackedSrc, setTrackedSrc] = useState(src);
  const [incoming, setIncoming] = useState<string | null>(null);
  const [fadeIn, setFadeIn] = useState(false);

  // Adjusting state during render (React's blessed pattern for "derive
  // state from a changed prop") instead of in an effect body — this is
  // what kicks off a new crossfade the instant `src` changes.
  if (src !== trackedSrc) {
    setTrackedSrc(src);
    setIncoming(src);
    setFadeIn(false);
  }

  useEffect(() => {
    if (!incoming) return;
    const raf = requestAnimationFrame(() => setFadeIn(true));
    return () => cancelAnimationFrame(raf);
  }, [incoming]);

  useEffect(() => {
    if (!incoming || !fadeIn) return;
    const t = setTimeout(() => {
      setCurrent(incoming);
      setIncoming(null);
      setFadeIn(false);
    }, 300);
    return () => clearTimeout(t);
  }, [incoming, fadeIn]);

  return (
    <>
      {current && (
        <Image src={current} alt={alt} fill sizes={sizes} className="object-cover" />
      )}
      {incoming && (
        <Image
          src={incoming}
          alt={alt}
          fill
          sizes={sizes}
          className="carousel-crossfade object-cover"
          style={{ opacity: fadeIn ? 1 : 0 }}
        />
      )}
    </>
  );
}

function ChevronLeft() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

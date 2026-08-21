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
  // Which side the new active card should slide in from, so clicking a
  // side card animates the same way as using the arrow that would've
  // reached it.
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    if (options.length === 0) return;
    onSelect(options[activeIndex].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, options]);

  if (options.length === 0) return null;

  const prev = () => {
    setDirection(-1);
    setActiveIndex((i) => (i - 1 + options.length) % options.length);
  };
  const next = () => {
    setDirection(1);
    setActiveIndex((i) => (i + 1) % options.length);
  };
  const goTo = (i: number, dir: 1 | -1) => {
    setDirection(dir);
    setActiveIndex(i);
  };

  const prevIndex = (activeIndex - 1 + options.length) % options.length;
  const nextIndex = (activeIndex + 1) % options.length;
  const showSides = options.length > 1;
  const active = options[activeIndex];
  const animationName = direction === 1 ? "carousel-in-right" : "carousel-in-left";

  return (
    <div className="w-full rounded-3xl bg-[#f4efea] p-1">
      <div className="flex flex-col gap-6 rounded-[20px] bg-[#faf9f5] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:gap-8 sm:rounded-3xl sm:p-10">
        <div className="flex shrink-0 flex-col items-center gap-4 text-center sm:w-[185px] sm:items-start">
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

          <div className="flex items-center justify-center gap-1.5 sm:gap-3">
            {showSides && (
              <SideCard option={options[prevIndex]} onClick={() => goTo(prevIndex, -1)} />
            )}

            <div
              key={active.id}
              className="flex flex-col items-center gap-2 rounded-2xl bg-white p-2 shadow-[0_8px_16px_rgba(0,0,0,0.05)] sm:gap-3 sm:rounded-[20px] sm:p-3"
              style={{ animation: `${animationName} 350ms ease-out` }}
            >
              <div className="relative h-[92px] w-[92px] overflow-hidden rounded-xl bg-[#f5ede3] sm:h-[138px] sm:w-[138px] sm:rounded-2xl">
                {active.imageUrl && (
                  <Image
                    src={active.imageUrl}
                    alt={active.name}
                    fill
                    sizes="(min-width: 640px) 138px, 92px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-semibold text-[#665e4e] sm:text-[13px]">
                  {active.name}
                </span>
                <span className="text-[9px] font-medium uppercase tracking-wider text-[#a89b85] sm:text-[10px]">
                  Seleccionado
                </span>
              </div>
            </div>

            {showSides && (
              <SideCard option={options[nextIndex]} onClick={() => goTo(nextIndex, 1)} />
            )}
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

function SideCard({
  option,
  onClick,
}: {
  option: BoxSlot["options"][number];
  onClick: () => void;
}) {
  return (
    <button
      key={option.id}
      type="button"
      onClick={onClick}
      style={{ animation: "carousel-fade-in 350ms ease-out" }}
      className="flex w-[52px] shrink-0 flex-col items-center gap-1.5 sm:w-[84px] sm:gap-2"
    >
      <div className="relative h-[52px] w-[52px] overflow-hidden rounded-lg bg-[#f5ede3] opacity-70 sm:h-[84px] sm:w-[84px] sm:rounded-xl">
        {option.imageUrl && (
          <Image
            src={option.imageUrl}
            alt={option.name}
            fill
            sizes="(min-width: 640px) 84px, 52px"
            className="object-cover"
          />
        )}
      </div>
      <span className="hidden w-full truncate text-center text-[10px] text-[#665e4e] sm:block">
        {option.name}
      </span>
    </button>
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

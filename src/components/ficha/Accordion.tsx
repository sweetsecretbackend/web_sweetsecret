"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

// Desplegables: se abre uno cada vez, con altura animada.
export function Accordion({ items }: { items: { title: string; body: React.ReactNode }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ul data-reveal className="grid border-t border-cordel/60">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <li key={item.title} className="border-b border-cordel/60">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-5 text-left text-[16px] md:text-[17px]"
            >
              {item.title}
              <ChevronRight
                aria-hidden
                strokeWidth={1.25}
                className={`size-5 transition-transform duration-500 ease-[var(--ease-salida)] ${isOpen ? "rotate-90" : ""}`}
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-salida)] ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <div className="max-w-[62ch] pb-6 text-[15px] leading-relaxed text-tinta-suave">{item.body}</div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

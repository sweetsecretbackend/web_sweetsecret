"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  {
    href: "/admin",
    label: "Catálogo",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 3.75h11a1 1 0 0 1 1 1V19a1.25 1.25 0 0 1-1.25 1.25h-9.5A1.25 1.25 0 0 1 6.25 19V4.75a1 1 0 0 1 1-1Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 3.75V7a2.5 2.5 0 0 0 5 0V3.75" />
      </svg>
    ),
  },
  {
    href: "/admin/pedidos",
    label: "Pedidos",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 3.75h10a1 1 0 0 1 1 1V20l-3-1.75L12 20l-3-1.75L6 20V4.75a1 1 0 0 1 1-1Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 8.5h6M9 11.5h6" />
      </svg>
    ),
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col gap-6 border-r border-[#eee7df] p-6">
      <nav className="flex flex-col gap-1.5">
        {ITEMS.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition ${
                active
                  ? "bg-[#f0d5c7] font-medium text-[#7a4732]"
                  : "text-[#514539] hover:bg-[#faf3ee]"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl border border-[#eee7df] bg-[#fdfaf6] p-5">
        <p className="text-lg">✨</p>
        <p className="mt-2 text-sm font-medium text-[#40382d]">
          ¿Necesitas ayuda?
        </p>
        <p className="mt-1 text-xs text-[#8a7a6a]">
          Contacta si tienes cualquier duda.
        </p>
        <Link
          href="/contacto"
          className="mt-3 block rounded-lg border border-[#dfd4cb] bg-white py-2 text-center text-sm text-[#514539] transition hover:bg-[#faf3ee]"
        >
          Contactar
        </Link>
      </div>
    </aside>
  );
}

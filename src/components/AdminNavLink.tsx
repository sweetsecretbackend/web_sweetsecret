"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNavLink() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return (
      <Link
        href="/"
        className="flex items-center gap-2 rounded-lg border border-[#dfd4cb] px-4 py-2.5 text-sm text-[#514539] transition hover:bg-[#faf3ee]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          className="h-4 w-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.75 12S6 5.75 12 5.75 21.25 12 21.25 12 18 18.25 12 18.25 2.75 12 2.75 12Z"
          />
          <circle cx="12" cy="12" r="2.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Ver tienda
      </Link>
    );
  }

  return (
    <Link href="/admin" className="text-sm text-[#41372d] underline">
      Admin
    </Link>
  );
}

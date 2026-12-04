"use client";

import { usePathname } from "next/navigation";

// Páginas sin pie: /regalos acaba en su cierre («¿Ninguna es la tuya?») y el
// constructor de «Crea tu regalo» es solo los pasos (decisión del dueño,
// 30-11-2026).
const NO_FOOTER = ["/regalos", "/regalos/crea/preparar"];

export function FooterGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return NO_FOOTER.includes(pathname) ? null : children;
}

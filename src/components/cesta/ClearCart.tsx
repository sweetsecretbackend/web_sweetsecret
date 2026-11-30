"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart-context";

/** Pago confirmado: la cesta se vacía. */
export function ClearCart() {
  const { clear } = useCart();
  useEffect(() => clear(), [clear]);
  return null;
}

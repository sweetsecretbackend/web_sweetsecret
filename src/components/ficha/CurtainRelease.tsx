"use client";

import { useEffect } from "react";
import { releaseCurtain } from "@/lib/curtain";

// Retira el telón de la transición tarjeta → ficha en cuanto la ficha se pinta.
export function CurtainRelease() {
  useEffect(() => {
    const id = requestAnimationFrame(() => releaseCurtain());
    return () => cancelAnimationFrame(id);
  }, []);
  return null;
}

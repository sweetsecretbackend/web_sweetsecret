// «Crea tu regalo» y la personalización de las cajas: lo que comparten el
// navegador, el servidor y el admin (sin dependencias de servidor).

/** Extras opcionales de un regalo. Las claves son fijas; nombre, explicación,
 *  precio y si se ofrece los cambia la admin (tabla GiftExtra). */
export const GIFT_EXTRAS = {
  dedicatoria: {
    name: "Dedicatoria",
    description: "La escribimos a mano en una tarjeta dentro de la caja.",
    enabled: true,
  },
  foto: {
    name: "Foto impresa",
    description: "Súbela y la imprimimos para tu regalo.",
    enabled: true,
  },
  qr: {
    name: "QR con vuestra canción",
    description: "Una tarjeta con un código que abre la canción que elijas.",
    // Aún no está definido cómo se hace: sale como «Próximamente».
    enabled: false,
  },
} as const;

export type GiftExtraKey = keyof typeof GIFT_EXTRAS;
export const GIFT_EXTRA_KEYS = Object.keys(GIFT_EXTRAS) as GiftExtraKey[];

export interface GiftExtra {
  key: GiftExtraKey;
  name: string;
  description: string | null;
  price: number;
  enabled: boolean;
}

export interface GiftPackaging {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
}

/** Dedicatoria: largo máximo (cabe en una tarjeta). */
export const DEDICATION_MAX = 300;

// Foto para imprimir. Se guarda el original, sin comprimir. Sin tamaño de
// impresión fijado todavía: se pide un mínimo razonable (una foto de móvil
// actual tiene más de 3000 px; lo que se rechaza son capturas y fotos
// reenviadas por WhatsApp, que se imprimen borrosas).
export const PHOTO_RULES = {
  /** Lado corto mínimo (por debajo, se rechaza). */
  minShortSide: 900,
  /** Lado corto recomendado (por debajo, se avisa pero se acepta). */
  goodShortSide: 1500,
  maxBytes: 20 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/heic", "image/heif", "image/webp"] as const,
};

export type PhotoQuality = "rechazada" | "justa" | "buena";

export function photoQuality(width: number, height: number): PhotoQuality {
  const short = Math.min(width, height);
  if (short < PHOTO_RULES.minShortSide) return "rechazada";
  return short < PHOTO_RULES.goodShortSide ? "justa" : "buena";
}

/** Lo personalizado de una línea (regalo personalizado o caja personalizable). */
export interface GiftPersonalization {
  dedication?: string;
  photoId?: string;
}

/** Texto de la dedicatoria tal y como se guarda: sin espacios sobrantes ni
 *  más de dos saltos seguidos, y como máximo DEDICATION_MAX caracteres. */
export function cleanDedication(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, DEDICATION_MAX);
}

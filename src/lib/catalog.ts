// Categorías de producto: las crea la admin (tabla `categories`, ver
// src/lib/categories.ts). Aquí, los colores que se le sugieren al crearlas;
// puede elegir cualquier otro.
export const CATEGORY_SWATCHES = [
  { label: "Arena", color: "#dcc19e" },
  { label: "Lavanda", color: "#c9c4da" },
  { label: "Rosa", color: "#e6bcb6" },
  { label: "Kraft", color: "#e6d4b9" },
  { label: "Melocotón", color: "#efc6a4" },
  { label: "Miel", color: "#e9d08e" },
  { label: "Terracota", color: "#d9a48c" },
  { label: "Niebla", color: "#c9d3dc" },
] as const;

export const isHexColor = (value: unknown): value is string => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

// Colores que la admin puede dar a una caja (BoxType.tint): tokens de la
// paleta, nunca un color escrito a mano. En /regalos, el fondo pasa de uno a
// otro según la caja que esté a la vista.
export const BOX_TINTS = {
  arena: { label: "Arena", color: "var(--color-velas)" },
  rosa: { label: "Rosa", color: "var(--color-delicias)" },
  lavanda: { label: "Lavanda", color: "var(--color-joyas)" },
  kraft: { label: "Kraft", color: "var(--color-kraft)" },
  crema: { label: "Crema", color: "var(--color-crema)" },
} as const;

export type BoxTint = keyof typeof BOX_TINTS;

export function boxTint(value: string): BoxTint {
  return value in BOX_TINTS ? (value as BoxTint) : "arena";
}

// Posiciones de imagen del sitio gestionadas desde el admin (SiteImage.key).
// Cada una declara su relación de aspecto para que el editor recorte igual
// que se ve en la web.
export const SITE_IMAGE_SLOTS = {
  // Logo completo (con «MORE THAN A GIFT»): cabecera, pie y telón de carga.
  // PNG/WebP con fondo transparente: se pinta del color del texto de cada
  // sitio (ver <Wordmark>).
  logo: { label: "Logo", aspect: "28 / 9" },
  // Portada
  "home.hero": { label: "Portada · foto principal (a pantalla completa)", aspect: "16 / 9" },
  "home.productos": { label: "Portada · qué encontrarás: Productos", aspect: "3 / 4" },
  "home.regalos": { label: "Portada · qué encontrarás: Regalos", aspect: "3 / 4" },
  "home.cajas": { label: "Portada · nuestras cajas (foto grande)", aspect: "4 / 5" },
  "home.crea": { label: "Crea tu regalo · la caja (portada y constructor)", aspect: "1 / 1" },
  // Regalos
  "regalos.intro": { label: "Regalos · foto de la entrada", aspect: "3 / 4" },
  "regalos.crea": { label: "Regalos · crea tu regalo (al final)", aspect: "4 / 5" },
  // Todas las páginas
  footer: { label: "Pie de página · franja de foto", aspect: "21 / 9" },
  // Tienda
  "tienda.hero": { label: "Tienda · foto de cabecera", aspect: "16 / 9" },
  // Cuenta (entrar, crear cuenta, recuperar la contraseña)
  cuenta: { label: "Cuenta · foto de entrar y crear cuenta", aspect: "3 / 4" },
} as const;

export type SiteImageKey = keyof typeof SITE_IMAGE_SLOTS;

// Zoom de las fotos del sitio: por debajo de 1 se aleja (sobra marco).
export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 2.5;

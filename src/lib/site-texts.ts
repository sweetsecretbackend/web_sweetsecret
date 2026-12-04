// Textos del sitio que la admin puede cambiar desde la propia web (modo
// edición). Cada uno tiene su posición (`key`), una etiqueta para reconocerlo
// y el texto por defecto, que se muestra mientras no se haya guardado otro.
//
// Marcado mínimo, el mismo al escribir y al guardar:
//   *palabras*      en cursiva (la cursiva serif de los titulares)
//   salto de línea  (Mayús+Intro en el editor) en cualquier texto
//   {categoria}     algunos textos admiten un dato que se rellena solo (ver `vars`)

interface TextSlot {
  label: string;
  default: string;
  /** Datos que se rellenan solos en este texto, p. ej. {categoria}. */
  vars?: readonly string[];
}

export const SITE_TEXTS = {
  // ── Portada · 1 ──
  "home.hero.titulo": { label: "Portada · titular", default: "*Pequeños* detalles,\ngrandes *momentos*" },
  "home.hero.texto": { label: "Portada · frase bajo el titular", default: "Velas, joyas y delicias para regalar, o para regalarte." },
  "home.hero.boton": { label: "Portada · botón", default: "VER TODOS LOS PRODUCTOS" },

  // ── Portada · 2 ──
  "home.encontraras.etiqueta": { label: "Qué encontrarás · etiqueta", default: "QUÉ ENCONTRARÁS" },
  "home.encontraras.titulo": { label: "Qué encontrarás · titular", default: "DOS FORMAS\n*de regalar*" },
  "home.encontraras.texto": {
    label: "Qué encontrarás · texto",
    default: "Piezas sueltas para elegir una a una, o cajas ya pensadas, con su packaging y listas para entregar.",
  },
  "home.encontraras.nota": { label: "Qué encontrarás · nota", default: "¿Ninguna te encaja? Crea la tuya, pieza a pieza." },
  "home.encontraras.productos": { label: "Qué encontrarás · título de Productos", default: "PRODUCTOS\n*uno a uno*" },
  "home.encontraras.regalos": { label: "Qué encontrarás · título de Regalos", default: "REGALOS\n*en caja*" },

  // ── Portada · 3 ──
  "home.cajas.titulo": { label: "Nuestras cajas · titular", default: "EXPLORA\n*nuestras cajas*" },
  "home.cajas.subtitulo": { label: "Nuestras cajas · título del carrusel", default: "CAJAS\n*de regalo*" },
  "home.cajas.nota": {
    label: "Nuestras cajas · nota",
    default: "PACKAGING PREMIUM INCLUIDO. SI NO HAY STOCK, LA PREPARAMOS POR ENCARGO.",
  },
  "home.cajas.boton": { label: "Nuestras cajas · botón (móvil)", default: "VER TODOS LOS REGALOS" },

  // ── Portada · 4 ──
  "home.crea.etiqueta": { label: "Crea tu regalo · etiqueta", default: "CAJA PERSONALIZADA" },
  "home.crea.titulo": { label: "Crea tu regalo · titular", default: "CREA\n*tu regalo*" },
  "home.crea.texto": {
    label: "Crea tu regalo · texto",
    default: "Combina productos sueltos y prepara un regalo a tu medida, sin tener que elegir una de nuestras cajas.",
  },
  "home.crea.paso1.titulo": { label: "Portada · Crea tu regalo, paso 1", default: "Llena la caja" },
  "home.crea.paso1.texto": { label: "Crea tu regalo · paso 1, texto", default: "Una vela, una joya y una delicia: una de cada, las que quieras." },
  "home.crea.paso2.titulo": { label: "Portada · Crea tu regalo, paso 2", default: "Elige el packaging" },
  "home.crea.paso2.texto": { label: "Crea tu regalo · paso 2, texto", default: "Estándar, o premium con cierre magnético." },
  "home.crea.paso3.titulo": { label: "Portada · Crea tu regalo, paso 3", default: "Hazlo tuyo" },
  "home.crea.paso3.texto": {
    label: "Crea tu regalo · paso 3, texto",
    default: "Una dedicatoria, una foto impresa o un QR con vuestra canción.",
  },
  "home.crea.boton": { label: "Crea tu regalo · botón", default: "EMPIEZA TU REGALO" },

  // ── Tienda ──
  "tienda.titulo": { label: "Tienda · titular", default: "CONOCE\nNUESTROS" },
  "tienda.titulo.cursiva": { label: "Tienda · titular, palabra grande", default: "productos" },
  "tienda.regalar.titulo": { label: "Tienda · tarjeta «para regalar», título", default: "¿Es para\n*regalar?*" },
  "tienda.regalar.texto": {
    label: "Tienda · tarjeta «para regalar», texto",
    default: "Mira nuestras cajas o crea la tuya con estos productos.",
  },
  "tienda.regalar.boton": { label: "Tienda · tarjeta «para regalar», botón", default: "VER REGALOS" },

  // ── Regalos (cajas prediseñadas) ──
  "regalos.etiqueta": { label: "Regalos · etiqueta", default: "CAJAS DE REGALO" },
  "regalos.titulo": { label: "Regalos · titular", default: "REGALOS\n*preparados*\nCON MIMO" },
  "regalos.texto": {
    label: "Regalos · texto de entrada",
    default: "Cada caja junta una vela, algo dulce, una joya y unos cuantos detalles pensados para un momento concreto. Elige la tuya y la preparamos a mano.",
  },
  "regalos.pista": { label: "Regalos · botón de la entrada (lleva a la primera caja)", default: "DESCUBRE LAS CAJAS" },
  "regalos.contenido": { label: "Regalos · título del contenido de cada caja", default: "QUÉ LLEVA" },
  "regalos.elegir": { label: "Regalos · aviso de componente a elegir", default: "a elegir" },
  "regalos.personalizar": { label: "Regalos · aviso de caja personalizable", default: "Se puede personalizar con una foto, una carta o una canción." },
  "regalos.boton": { label: "Regalos · botón de cada caja", default: "VER LA CAJA" },
  "regalos.crea.titulo": { label: "Regalos · cierre, titular", default: "¿NINGUNA\nES *la tuya?*" },
  "regalos.crea.texto": {
    label: "Regalos · cierre, texto",
    default: "Elige tú las piezas, una a una, y te lo preparamos en su caja, con lazo y relleno.",
  },
  "regalos.crea.boton": { label: "Regalos · cierre, botón", default: "CREA TU REGALO" },

  // ── Crea tu regalo (/regalos/crea) ──
  "crea.titulo": { label: "Crea tu regalo · titular", default: "CREA\n*tu regalo*" },
  "crea.texto": {
    label: "Crea tu regalo · frase",
    default: "Elige una vela, una joya y una delicia, mételas en su caja y añade, si quieres, una dedicatoria o una foto. Nosotras lo preparamos a mano.",
  },
  "crea.paso1.titulo": { label: "Crea tu regalo · paso 1", default: "Llena la caja" },
  "crea.paso1.texto": { label: "Crea tu regalo · paso 1, texto", default: "Una pieza de cada: vela, joya y delicia. Las que quieras." },
  "crea.paso2.titulo": { label: "Crea tu regalo · paso 2", default: "Elige el packaging" },
  "crea.paso2.texto": { label: "Crea tu regalo · paso 2, texto", default: "Estándar, o premium con cierre magnético." },
  "crea.paso3.titulo": { label: "Crea tu regalo · paso 3", default: "Hazlo tuyo" },
  "crea.paso3.texto": { label: "Crea tu regalo · paso 3, texto", default: "Una dedicatoria, una foto impresa o un QR con vuestra canción." },
  "crea.boton": { label: "Crea tu regalo · botón", default: "EMPEZAR MI REGALO" },
  "crea.burbuja": { label: "Crea tu regalo · etiqueta sobre la foto", default: "Dedicatoria y foto" },

  // ── Pie de página ──
  "pie.instagram.titulo": { label: "Pie · tarjeta de Instagram, titular", default: "SÍGUENOS\nEN INSTAGRAM" },
  "pie.instagram.texto": { label: "Pie · tarjeta de Instagram, texto", default: "Cajas nuevas, novedades y el día a día del taller." },
  "pie.instagram.nota": {
    label: "Pie · tarjeta de Instagram, nota",
    default: "¿Un regalo con prisa o una duda? Escríbenos por mensaje directo.",
  },
  "pie.lema": {
    label: "Pie · lema bajo el logo",
    default: "Velas, joyas, delicias y cajas de regalo.\nPequeños detalles, grandes momentos.",
  },

  // ── Ficha de producto ──
  "ficha.frase": {
    label: "Ficha · frase con el asterisco",
    default: "Un detalle de *{categoria}* para regalar, o para *regalarte*.",
    vars: ["categoria"],
  },
  "ficha.detalles.titulo": { label: "Ficha · título de los desplegables", default: "*todo sobre el*\nPRODUCTO" },
  "ficha.relacionados.titulo": {
    label: "Ficha · título del carrusel de la misma categoría",
    default: "MÁS DE\n*{categoria}*",
    vars: ["categoria"],
  },

  // ── Cuenta ──
  "cuenta.etiqueta": { label: "Cuenta · etiqueta de arriba", default: "TU CUENTA" },
  "cuenta.entrar.titulo": { label: "Entrar · titular", default: "HOLA\n*de nuevo*" },
  "cuenta.entrar.texto": { label: "Entrar · frase", default: "Entra con tu email y tu contraseña." },
  "cuenta.entrar.registro": { label: "Entrar · invitación a crear cuenta", default: "¿Aún no tienes cuenta? La necesitas para comprar." },
  "cuenta.registro.titulo": { label: "Crear cuenta · titular", default: "CREA\n*tu cuenta*" },
  "cuenta.registro.texto": { label: "Crear cuenta · frase", default: "La necesitas para comprar. Para mirar, no hace falta." },
  "cuenta.olvido.titulo": { label: "Recuperar contraseña · titular", default: "¿OLVIDASTE\n*tu contraseña?*" },
  "cuenta.olvido.texto": {
    label: "Recuperar contraseña · frase",
    default: "Escribe tu email y te mandamos un enlace para elegir otra.",
  },
  "cuenta.nueva.titulo": { label: "Contraseña nueva · titular", default: "ELIGE UNA\n*contraseña nueva*" },
  "cuenta.caducado.titulo": { label: "Enlace caducado · titular", default: "ENLACE\n*caducado*" },
  "cuenta.caducado.texto": {
    label: "Enlace caducado · frase",
    default: "Este enlace ya no vale: caduca al rato o al usarlo. Pide otro y te llegará al momento.",
  },
  "cuenta.revisa.titulo": { label: "Confirma tu email · titular", default: "REVISA\n*tu correo*" },
  "cuenta.confirmado.titulo": { label: "Email confirmado · titular", default: "EMAIL\n*confirmado*" },
  "cuenta.confirmado.texto": { label: "Email confirmado · frase", default: "Tu cuenta está lista y ya has entrado." },
  "cuenta.confirmar.caducado": {
    label: "Confirmar email · enlace caducado",
    default: "Este enlace de confirmación ya no vale: caduca a las 24 horas. Escribe tu email y te mandamos otro.",
  },
} as const satisfies Record<string, TextSlot>;

export type SiteTextKey = keyof typeof SITE_TEXTS;
export type SiteTexts = Record<SiteTextKey, string>;

export const MAX_TEXT_LENGTH = 400;

export function isSiteTextKey(key: string): key is SiteTextKey {
  return Object.hasOwn(SITE_TEXTS, key);
}

/** Deja el texto como se guarda: sin espacios de más ni líneas vacías. */
export function normalizeText(raw: string): string {
  return raw
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, MAX_TEXT_LENGTH);
}

/** Rellena los datos de un texto ({categoria}…). */
export function fillVars(value: string, vars?: Record<string, string>): string {
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (all, name: string) => vars[name] ?? all);
}

export interface TextRun {
  text: string;
  italic: boolean;
}

/** Parte el texto en líneas y, en cada una, tramos normales y en cursiva. */
export function parseText(value: string): TextRun[][] {
  return value.split("\n").map((line) =>
    line
      .split(/(\*[^*]+\*)/)
      .filter(Boolean)
      .map((part) =>
        part.length > 2 && part.startsWith("*") && part.endsWith("*")
          ? { text: part.slice(1, -1), italic: true }
          : { text: part.replace(/\*/g, ""), italic: false },
      ),
  );
}

/** Versión en texto plano (para aria-label o metadatos). */
export function plainText(value: string): string {
  return value.replace(/\*/g, "").replace(/\n/g, " ");
}

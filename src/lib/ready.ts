// Señal de "la web ya se ve": la emite la pantalla de carga al levantarse (o
// en cuanto se monta, si esta sesión ya la vio). Las entradas de la portada
// esperan a esta señal para no animarse por debajo del telón.

declare global {
  interface Window {
    __ssListo?: boolean;
  }
}

const EVENT = "ss:listo";

export function markSiteReady() {
  if (window.__ssListo) return;
  window.__ssListo = true;
  window.dispatchEvent(new Event(EVENT));
}

export function onSiteReady(cb: () => void): () => void {
  if (window.__ssListo) {
    cb();
    return () => {};
  }
  window.addEventListener(EVENT, cb, { once: true });
  return () => window.removeEventListener(EVENT, cb);
}

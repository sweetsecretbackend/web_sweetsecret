// Prototipos de portada: utilidades compartidas.
// La secuencia "vídeo" es un PLACEHOLDER: simula un plano que avanza con el
// scroll moviendo una cámara virtual sobre fotos de prueba. En la versión
// real se sustituye por los fotogramas de un vídeo corto (ver prompt de IA).
window.SS = (() => {
  const loadImages = (srcs) =>
    Promise.all(
      srcs.map(
        (src) =>
          new Promise((res) => {
            const img = new Image();
            img.onload = () => res(img);
            img.src = src;
          }),
      ),
    );

  // Dibuja una imagen en modo "cover", con zoom (s) y punto focal (x, y en 0..1).
  function drawCover(ctx, img, w, h, s, fx, fy, alpha = 1, blur = 0) {
    const r = Math.max(w / img.width, h / img.height) * s;
    const iw = img.width * r;
    const ih = img.height * r;
    let x = w / 2 - iw * fx;
    let y = h / 2 - ih * fy;
    x = Math.min(0, Math.max(w - iw, x));
    y = Math.min(0, Math.max(h - ih, y));
    ctx.globalAlpha = alpha;
    ctx.filter = blur ? `blur(${blur}px)` : "none";
    ctx.drawImage(img, x, y, iw, ih);
    ctx.globalAlpha = 1;
    ctx.filter = "none";
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (t) => Math.min(1, Math.max(0, t));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  // Planos: cada uno con su imagen, tramo [start, end] del scroll y movimiento de cámara.
  const SHOTS = [
    { i: 0, start: 0.0, end: 0.48, from: { s: 2.1, x: 0.62, y: 0.6 }, to: { s: 1.05, x: 0.5, y: 0.5 } },
    { i: 1, start: 0.4, end: 0.78, from: { s: 1.35, x: 0.5, y: 0.35 }, to: { s: 1.08, x: 0.5, y: 0.55 } },
    { i: 2, start: 0.7, end: 1.0, from: { s: 1.3, x: 0.3, y: 0.5 }, to: { s: 1.0, x: 0.5, y: 0.5 } },
  ];
  const FADE = 0.08;

  function sequence(canvas, imgs, { blurIn = 0 } = {}) {
    const ctx = canvas.getContext("2d");
    let last = 0;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      render(last);
    }
    function render(p) {
      last = p;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "#2e2a22";
      ctx.fillRect(0, 0, w, h);
      for (const shot of SHOTS) {
        if (p < shot.start - 0.001 || p > shot.end + 0.001) continue;
        const t = ease(clamp01((p - shot.start) / (shot.end - shot.start)));
        const fadeIn = shot.start === 0 ? 1 : clamp01((p - shot.start) / FADE);
        const blur = blurIn && shot.start === 0 ? (1 - clamp01(p / 0.3)) * blurIn : 0;
        drawCover(
          ctx,
          imgs[shot.i],
          w,
          h,
          lerp(shot.from.s, shot.to.s, t),
          lerp(shot.from.x, shot.to.x, t),
          lerp(shot.from.y, shot.to.y, t),
          fadeIn,
          blur,
        );
      }
    }
    window.addEventListener("resize", size);
    size();
    return render;
  }

  function smoothScroll() {
    if (!window.Lenis || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
  }

  return { loadImages, drawCover, sequence, smoothScroll, clamp01, ease };
})();

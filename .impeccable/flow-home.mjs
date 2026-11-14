// Portada: capturas de la carga y de un recorrido con scroll (rueda, para Lenis).
// Uso: node .impeccable/flow-home.mjs [url] [ancho] [alto] [pasos] [carpeta]
import { chromium } from "playwright";
import fs from "node:fs";
const [, , url = "http://localhost:3000/", w = "1440", h = "900", steps = "16", out = ".impeccable/review/home"] = process.argv;
const dir = `${out}/${w}`;
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const mobile = +w < 600;
const p = await b.newPage({ viewport: { width: +w, height: +h }, isMobile: mobile, hasTouch: mobile });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await p.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
let i = 0;
const snap = () => p.screenshot({ path: `${dir}/${String(i++).padStart(2, "0")}.png` });
for (const t of [300, 700, 900, 900, 900]) { await p.waitForTimeout(t); await snap(); }
for (let k = 0; k < +steps; k++) {
  if (mobile) await p.evaluate((dy) => window.scrollBy(0, dy), +h * 0.7);
  else await p.mouse.wheel(0, +h * 0.7);
  await p.waitForTimeout(1100);
  await snap();
}
const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log(`overflow-x=${overflow}px`, errors.length ? "\nERRORES:\n" + errors.join("\n") : "sin errores");
await b.close();

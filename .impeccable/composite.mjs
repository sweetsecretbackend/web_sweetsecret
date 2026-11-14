// Captura una página en escritorio (1440x900) y móvil (390x844, página entera
// recortada a la altura del escritorio) y las compone lado a lado en un PNG.
// Uso: node composite.mjs <archivo.html|url> <salida.png>
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import path from "node:path";

const [, , target, out] = process.argv;
const url = /^https?:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const browser = await chromium.launch();

async function shot(width, height, full) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const buf = await page.screenshot({ fullPage: full });
  await page.close();
  return buf.toString("base64");
}

const desk = await shot(1440, 900, false);
const mob = await shot(390, 844, true);
const page = await browser.newPage({ viewport: { width: 1440 + 390 + 72, height: 900 + 48 } });
await page.setContent(`<body style="margin:0;background:#2b2622;display:flex;gap:24px;padding:24px;align-items:flex-start;height:${900}px;overflow:hidden">
  <img src="data:image/png;base64,${desk}" style="width:1440px;border-radius:6px">
  <div style="width:390px;height:900px;overflow:hidden;border-radius:18px"><img src="data:image/png;base64,${mob}" style="width:390px;display:block"></div>
</body>`);
await page.screenshot({ path: out });
await browser.close();
console.log(out, "ok");

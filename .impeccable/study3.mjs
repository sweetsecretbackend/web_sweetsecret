import { chromium } from "playwright";
import fs from "node:fs";
const base = ".impeccable/review/truekind";
const b = await chromium.launch();
async function seq(name, url, w, h, opts = {}) {
  const dir = `${base}/${name}`; fs.mkdirSync(dir, { recursive: true });
  const mobile = w < 600;
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
  await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  let i = 0;
  const snap = async () => p.screenshot({ path: `${dir}/${String(i++).padStart(2, "0")}.png` });
  for (let k = 0; k < (opts.waitFrames ?? 6); k++) { await p.waitForTimeout(opts.waitStep ?? 700); await snap(); }
  for (let k = 0; k < (opts.scrolls ?? 10); k++) { await p.mouse.wheel(0, opts.dy ?? h * 0.6); await p.waitForTimeout(800); await snap(); }
  if (opts.after) await opts.after(p, snap);
  await p.close();
}
await seq("heroload", "https://truekindskincare.com", 1440, 900, { waitFrames: 14, waitStep: 400, scrolls: 0 });
await seq("shop", "https://truekindskincare.com/products", 1440, 900, { waitFrames: 8, scrolls: 12 });
await seq("pdp", "https://truekindskincare.com/products/rosehip-bakuchiol-skin-perfecting-oil", 1440, 900, { waitFrames: 8, scrolls: 10 });
await seq("mhome", "https://truekindskincare.com", 390, 844, { waitFrames: 12, waitStep: 500, scrolls: 22, dy: 500 });
await seq("mshop", "https://truekindskincare.com/products", 390, 844, { waitFrames: 8, scrolls: 12, dy: 500 });
await seq("mpdp", "https://truekindskincare.com/products/rosehip-bakuchiol-skin-perfecting-oil", 390, 844, { waitFrames: 8, scrolls: 10, dy: 500 });
await b.close();
console.log("ok");

// Uso: node study.mjs <url> <carpeta> [ancho] [alto] [pasos]
// Recorre la página haciendo scroll gradual y captura cada viewport; vuelca estructura y librerías.
import { chromium } from "playwright";
import fs from "node:fs";
const [, , url, dir, w = "1440", h = "900", steps = "24"] = process.argv;
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
const mobile = +w < 600;
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile,
  userAgent: mobile ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" : undefined });
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(4000);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const n = +steps;
for (let i = 0; i <= n; i++) {
  const y = Math.round((total - +h) * (i / n));
  // scroll gradual para disparar los ScrollTrigger
  await page.mouse.wheel(0, 0);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${dir}/${String(i).padStart(2, "0")}.png` });
}
const info = await page.evaluate(() => ({
  total: document.documentElement.scrollHeight,
  title: document.title,
  globals: ["gsap", "ScrollTrigger", "Lenis", "lenis", "Swiper", "barba", "Splitting", "LocomotiveScroll", "THREE", "Shopify"].filter((k) => k in window),
  scripts: [...document.scripts].map((s) => s.src).filter(Boolean).slice(0, 40),
  sections: [...document.querySelectorAll("main > *, main section, [class*=section]")].slice(0, 60).map((s) => ({ tag: s.tagName, cls: String(s.className).slice(0, 80), h: Math.round(s.getBoundingClientRect().height), text: (s.innerText || "").replace(/\s+/g, " ").slice(0, 140) })),
  fonts: [...new Set([...document.querySelectorAll("h1,h2,h3,p,a,button")].slice(0, 200).map((e) => getComputedStyle(e).fontFamily))].slice(0, 8),
}));
fs.writeFileSync(`${dir}/info.json`, JSON.stringify(info, null, 2));
console.log("total", info.total, "globals", info.globals);
await browser.close();

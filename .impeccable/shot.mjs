// Uso: node shot.mjs <url-o-ruta> <salida.png> [ancho] [alto] [fullPage]
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import path from "node:path";

const [, , target, out, w = "1440", h = "900", full = "0"] = process.argv;
const url = /^https?:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
await page.screenshot({ path: out, fullPage: full === "1" });
console.log(`${out} ok · overflow-x=${overflow}px`);
await browser.close();

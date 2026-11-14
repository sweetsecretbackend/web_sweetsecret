import { chromium } from "playwright";
import fs from "node:fs";
const dir = ".impeccable/review/truekind/mexplore"; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await p.goto("https://truekindskincare.com", { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(7000);
const y = await p.evaluate(() => { const s=[...document.querySelectorAll("section")].find(s => /EXPLORE/i.test(s.innerText)); return s.getBoundingClientRect().top + scrollY; });
for (let s = 0; s < y - 200; s += 300) { await p.evaluate(()=>scrollBy(0,300)); await p.waitForTimeout(80); }
await p.waitForTimeout(800);
for (let i = 0; i < 20; i++) { await p.evaluate(()=>scrollBy(0,170)); await p.waitForTimeout(500); await p.screenshot({ path: `${dir}/${String(i).padStart(2,"0")}.png` }); }
// arrastrar el carrusel
await b.close();

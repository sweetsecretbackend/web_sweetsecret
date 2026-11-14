import { chromium } from "playwright";
import fs from "node:fs";
const dir = ".impeccable/review/truekind/explore"; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("https://truekindskincare.com", { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(7000);
// bajar hasta el principio de "explore"
for (let k = 0; k < 14; k++) { await p.mouse.wheel(0, 200); await p.waitForTimeout(150); }
await p.waitForTimeout(800);
for (let i = 0; i < 24; i++) {
  await p.mouse.wheel(0, 150); await p.waitForTimeout(450);
  await p.screenshot({ path: `${dir}/${String(i).padStart(2, "0")}.png` });
}
const info = await p.evaluate(() => {
  const sec = [...document.querySelectorAll("section")].find(s => /EXPLORE/i.test(s.innerText));
  const out = [];
  sec.querySelectorAll("*").forEach(el => { const cs = getComputedStyle(el); if (cs.position === "sticky" || cs.position === "fixed" || (el.style.transform && el.style.transform !== "none")) out.push({ tag: el.tagName, cls: String(el.className).slice(0,60), pos: cs.position, tr: el.style.transform, h: Math.round(el.getBoundingClientRect().height), w: Math.round(el.getBoundingClientRect().width) }); });
  return out.slice(0, 40);
});
console.log(JSON.stringify(info, null, 1));
await b.close();

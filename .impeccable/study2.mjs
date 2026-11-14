import { chromium } from "playwright";
import fs from "node:fs";
const dir = ".impeccable/review/truekind/hero"; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("https://truekindskincare.com", { waitUntil: "domcontentloaded" });
for (let i = 0; i < 8; i++) { await p.waitForTimeout(500); await p.screenshot({ path: `${dir}/load${i}.png` }); }
for (let i = 0; i <= 14; i++) {
  await p.mouse.wheel(0, 150); await p.waitForTimeout(700);
  await p.screenshot({ path: `${dir}/${String(i).padStart(2, "0")}.png` });
}
const links = await p.evaluate(() => [...document.querySelectorAll("a")].map((a) => a.href + " | " + a.innerText.trim().slice(0, 30)).filter((x, i, arr) => arr.indexOf(x) === i));
console.log(links.join("\n"));
await b.close();

import { chromium } from "playwright";
import fs from "node:fs";
const dir = ".impeccable/review/truekind/shop2"; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("https://truekindskincare.com/products", { waitUntil: "networkidle", timeout: 60000 });
await p.waitForTimeout(6500);
let i = 0; const snap = (n) => p.screenshot({ path: `${dir}/${String(i++).padStart(2,"0")}-${n}.png` });
await snap("top");
for (let k = 0; k < 5; k++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(500); await snap("s"); }
fs.writeFileSync(`${dir}/filters.html`, await p.evaluate(() => { const f=[...document.querySelectorAll("aside, [class*=filter]")][0]; return f? f.outerHTML.slice(0,5000):"none"; }));
// pulsar un filtro (segunda gama)
const opt = p.getByText(/varnaya blends/i).first();
try { await opt.click({ timeout: 4000 }); } catch (e) { console.log("no click", e.message); }
for (const t of [200, 500, 1000]) { await p.waitForTimeout(t); await snap("filter"); }
// abrir "type"
const type = p.getByText(/^type$/i).first();
try { await type.click({ timeout: 4000 }); await p.waitForTimeout(800); await snap("type"); } catch (e) { console.log("no type"); }
// carrusel siguiente
await b.close();

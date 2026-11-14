import { chromium } from "playwright";
import fs from "node:fs";
const dir = ".impeccable/review/truekind/cart"; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
for (const [w,h,tag] of [[1440,900,"d"],[390,844,"m"]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w<600, hasTouch: w<600 });
  await p.goto("https://truekindskincare.com/products/rosehip-bakuchiol-skin-perfecting-oil", { waitUntil: "networkidle", timeout: 60000 });
  await p.waitForTimeout(6000);
  // abrir la cesta vacía
  const header = await p.evaluate(() => [...document.querySelectorAll("header button, header a, nav button")].map((e,i)=>i+":"+e.className+":"+e.getAttribute("aria-label")).join("\n"));
  fs.writeFileSync(`${dir}/${tag}-header.txt`, header);
  let i = 0; const snap = async (n) => p.screenshot({ path: `${dir}/${tag}-${String(i++).padStart(2,"0")}-${n}.png` });
  const add = p.getByText(/add to cart/i).first();
  await add.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  await add.click({ force: true });
  for (const t of [80, 150, 250, 400, 700, 1200]) { await p.waitForTimeout(t); await snap("add"); }
  fs.writeFileSync(`${dir}/${tag}-drawer.html`, await p.evaluate(() => { const el=[...document.querySelectorAll("aside, [class*=cart], [class*=Cart]")].filter(e=>e.getBoundingClientRect().width>200)[0]; return el ? el.outerHTML.slice(0, 6000) : "none"; }));
  // cerrar
  await p.keyboard.press("Escape"); await p.waitForTimeout(300); await snap("esc");
  const close = p.locator("[class*=close]").first();
  if (await close.count()) { try { await close.click({ timeout: 2000 }); } catch {} }
  for (const t of [100, 250, 500]) { await p.waitForTimeout(t); await snap("close"); }
  await p.close();
}
await b.close();

import { chromium } from "playwright";
import fs from "node:fs";
const dir = ".impeccable/review/truekind/quick"; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("https://truekindskincare.com/products/rosehip-bakuchiol-skin-perfecting-oil", { waitUntil: "networkidle", timeout: 60000 });
await p.waitForTimeout(6000);
await p.screenshot({ path: `${dir}/pdp-top.png` });
await p.goto("https://truekindskincare.com/products", { waitUntil: "networkidle", timeout: 60000 });
await p.waitForTimeout(6000);
await p.mouse.wheel(0, 900); await p.waitForTimeout(1500);
await p.screenshot({ path: `${dir}/shop-cards.png` });
// hover sobre una tarjeta
const card = p.locator("a.product__card:visible").first();
await card.hover(); await p.waitForTimeout(900);
await p.screenshot({ path: `${dir}/card-hover.png` });
// botón de bolsa en la tarjeta (dentro o junto al enlace)
const html = await card.evaluate((a) => a.closest("div,li,article")?.outerHTML.slice(0, 2500));
fs.writeFileSync(`${dir}/card.html`, html || "");
const bag = card.locator("button").first();
if (await bag.count()) { await bag.click({ force: true }); await p.waitForTimeout(1500); await p.screenshot({ path: `${dir}/bag-click.png` }); }
await card.click(); await p.waitForTimeout(400); await p.screenshot({ path: `${dir}/nav-0.png` });
await p.waitForTimeout(800); await p.screenshot({ path: `${dir}/nav-1.png` });
await p.waitForTimeout(1500); await p.screenshot({ path: `${dir}/nav-2.png` });
await b.close(); console.log("ok");

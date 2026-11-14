// Mide en truekind: tarjeta del pie frente al scroll, columnas del pie, tienda y su cabecera.
import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("https://truekindskincare.com/", { waitUntil: "networkidle", timeout: 90000 });
await p.waitForTimeout(4000);
const shopHref = await p.evaluate(() => [...document.querySelectorAll("a")].find((a) => /^shop$/i.test(a.textContent.trim()))?.href);
console.log("shop:", shopHref);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
const probe = () => p.evaluate(() => {
  const h = [...document.querySelectorAll("*")].find((e) => /^HEAR MORE/i.test(e.textContent.trim()) && e.textContent.trim().length < 30);
  let card = h;
  while (card && card !== document.body) {
    const m = getComputedStyle(card).backgroundColor.match(/\d+/g);
    if (m && +m[0] < 80 && (m[3] === undefined || +m[3] > 0)) break;
    card = card.parentElement;
  }
  const r = card.getBoundingClientRect();
  const img = [...document.querySelectorAll("img,video")].filter((i) => i.getBoundingClientRect().width > 1000).pop();
  const ir = img?.getBoundingClientRect();
  return { y: Math.round(scrollY), card: [r.left, r.top, r.width, r.height].map(Math.round), cardT: getComputedStyle(card).transform, h2: getComputedStyle(h).fontSize, img: ir && [Math.round(ir.top), Math.round(ir.height)], imgT: img && getComputedStyle(img).transform };
});
for (const off of [2400, 2200, 2000, 1800, 1600, 1400, 1200, 1000, 900]) {
  await p.evaluate((y) => window.scrollTo(0, y), H - off);
  await p.waitForTimeout(1200);
  console.log(JSON.stringify(await probe()));
}
console.log("pie", JSON.stringify(await p.evaluate(() => {
  const leaf = (re) => [...document.querySelectorAll("*")].filter((e) => re.test(e.textContent.trim()) && e.children.length === 0).map((e) => ({ t: e.textContent.trim(), x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top), f: getComputedStyle(e).fontSize }));
  return [...leaf(/^(EXPLORE|FOLLOW US|CONTACT US|Shop|Instagram|Philosophy)$/i)];
})));
await p.screenshot({ path: ".impeccable/review/truekind/pie-medida.png" });

await p.goto(shopHref, { waitUntil: "networkidle", timeout: 90000 });
await p.waitForTimeout(4500);
await p.screenshot({ path: ".impeccable/review/truekind/shop-0.png" });
const hero = () => p.evaluate(() => {
  const big = [...document.querySelectorAll("img,video")].filter((i) => i.getBoundingClientRect().width > 700).slice(0, 1).map((i) => {
    const r = i.getBoundingClientRect(); const chain = []; let n = i; for (let k = 0; k < 4 && n; k++) { const t = getComputedStyle(n).transform; chain.push(t === "none" ? "-" : t); n = n.parentElement; }
    return { r: [r.left, r.top, r.width, r.height].map(Math.round), chain };
  });
  return { y: Math.round(scrollY), big };
});
for (const y of [0, 150, 300, 450, 600, 750]) {
  await p.evaluate((y) => window.scrollTo(0, y), y);
  await p.waitForTimeout(1000);
  console.log("shop", JSON.stringify(await hero()));
}
await p.evaluate(() => window.scrollTo(0, 1000));
await p.waitForTimeout(2000);
await p.screenshot({ path: ".impeccable/review/truekind/shop-1.png" });
console.log("layout", JSON.stringify(await p.evaluate(() => {
  const leaf = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && e.textContent.trim() && e.getBoundingClientRect().top > 0 && e.getBoundingClientRect().top < 900 && e.getBoundingClientRect().left < 300).slice(0, 14).map((e) => ({ t: e.textContent.trim().slice(0, 24), x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top), f: getComputedStyle(e).fontSize }));
  const imgs = [...document.querySelectorAll("img")].filter((i) => { const r = i.getBoundingClientRect(); return r.top > 0 && r.top < 900 && r.width > 50; }).slice(0, 6).map((i) => { let c = i; for (let k = 0; k < 6; k++) { const r = c.parentElement.getBoundingClientRect(); if (r.height > 250) { c = c.parentElement; break; } c = c.parentElement; } const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
  return { leaf, cards: imgs };
})));
await b.close();

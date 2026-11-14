import { chromium } from "playwright";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on("pageerror", (e) => console.log("pageerror:", e.message));
p.on("console", (m) => m.type() === "error" && console.log("console.error:", m.text().slice(0, 300)));
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(3000);
console.log(await p.evaluate(() => [...document.querySelectorAll("[data-door-text] > *")].map((el) => {
  const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
  return `${el.tagName} op=${cs.opacity} tr=${cs.transform} y=${Math.round(r.top)} h=${Math.round(r.height)} inline="${el.getAttribute("style") ?? ""}"`;
}).join("\n")));
await b.close();

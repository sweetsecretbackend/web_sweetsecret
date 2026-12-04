import { chromium } from "playwright";
import path from "node:path";
import { pathToFileURL } from "node:url";
const dir = ".impeccable/mocks/regalo";
const b = await chromium.launch();
for (const f of ["a-paneles", "b-etiqueta", "c-carta"]) {
  for (const [w, h, tag] of [[1440, 900, "d"], [390, 844, "m"]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: tag === "m" ? 2 : 1 });
    await p.goto(pathToFileURL(path.resolve(dir, f + ".html")).href, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(600);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    if (sw > w) console.log(`${f} ${tag}: scroll horizontal ${sw}px`);
    await p.screenshot({ path: `${dir}/capturas/${f}-${tag}-0.png` });
    const targets = await p.evaluate(() => {
      const panels = [...document.querySelectorAll(".panel, .tanda")];
      const list = panels.length ? panels : [document.getElementById("constructor")];
      return list.map((e) => e.getBoundingClientRect().top + scrollY - (document.querySelector(".cab").offsetHeight + (document.querySelector(".chips")?.offsetHeight ?? 0)));
    });
    let k = 1;
    for (const y of targets.slice(0, 4)) {
      await p.evaluate((y) => scrollTo(0, y), y);
      await p.waitForTimeout(350);
      await p.screenshot({ path: `${dir}/capturas/${f}-${tag}-${k++}.png` });
    }
    await p.close();
  }
}
await b.close();

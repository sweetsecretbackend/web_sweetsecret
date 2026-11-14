// Uso: node sheet.mjs <carpeta> <salida.png> <desde> <hasta> [columnas] [anchoCelda]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
const [, , dir, out, from = "0", to = "5", cols = "3", cw = "600"] = process.argv;
const files = fs.readdirSync(dir).filter((f) => /^\d+\.png$/.test(f)).sort().slice(+from, +to + 1);
const imgs = files.map((f) => `<figure><img src="data:image/png;base64,${fs.readFileSync(path.join(dir, f)).toString("base64")}"><figcaption>${f}</figcaption></figure>`).join("");
const html = `<style>body{margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:8px;padding:8px;width:max-content}figure{margin:0}img{width:${cw}px;display:block}figcaption{color:#fff;font:12px sans-serif}</style>${imgs}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } });
await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log(out);

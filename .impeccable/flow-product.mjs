// Flujo: ficha de producto con variantes → elegir → añadir → cesta abierta.
import { chromium } from "playwright";

const out = process.argv[2] ?? ".impeccable/review";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:3000/productos/velas-y-aromas/00000000-0000-4000-8000-000000000001", { waitUntil: "networkidle" });
// Intentar añadir sin elegir: debe avisar.
await page.getByRole("button", { name: /Añadir a la cesta/ }).click();
await page.screenshot({ path: `${out}/flow-1-sin-variante.png`, fullPage: true });
await page.getByText("Lavanda").click();
await page.getByRole("button", { name: /Añadir a la cesta/ }).click();
await page.waitForTimeout(450);
await page.screenshot({ path: `${out}/flow-2-cesta.png` });
const badge = await page.getByRole("button", { name: /Abrir la cesta/ }).getAttribute("aria-label");
console.log("cesta:", badge);
await browser.close();

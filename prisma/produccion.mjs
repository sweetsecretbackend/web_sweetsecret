// Ejecuta un comando contra la base de datos de PRODUCCIÓN (Seenode) en vez
// de la local. Lee `.env.produccion` (no se sube al repo; plantilla en
// `.env.produccion.example`) y lanza el comando con esas variables. Como
// dotenv no pisa variables ya puestas, `prisma.config.ts` y los scripts de
// `prisma/` usan la base de producción aunque carguen `.env.local`.
//
//   npm run prod:db:push            crea o actualiza las tablas
//   npm run prod:seed               las 3 cajas prediseñadas (idempotente)
//   npm run prod:admin -- <email>   da permisos de admin (sin email, lista)
//   npm run prod -- <comando>       cualquier otro (p. ej. npx prisma studio)
//
// Sin `.env.produccion`, no hace nada. La demo (`seed:demo`) se niega a
// correr en producción.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { parse } from "dotenv";

const FILE = ".env.produccion";
if (!fs.existsSync(FILE)) {
  console.error(`Falta ${FILE}. Cópialo de ${FILE}.example y pon la DATABASE_URL de Seenode.`);
  process.exit(1);
}
const vars = parse(fs.readFileSync(FILE));
if (!vars.DATABASE_URL) {
  console.error(`${FILE} no tiene DATABASE_URL.`);
  process.exit(1);
}
const cmd = process.argv.slice(2);
if (!cmd.length) {
  console.error("Uso: npm run prod -- <comando>");
  process.exit(1);
}

let host = "?";
try {
  const u = new URL(vars.DATABASE_URL);
  host = `${u.hostname}${u.port ? ":" + u.port : ""}${u.pathname}`;
} catch {}
console.log(`\x1b[41m\x1b[97m PRODUCCIÓN \x1b[0m ${host} → ${cmd.join(" ")}\n`);

const r = spawnSync(cmd[0], cmd.slice(1), {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, ...vars, SS_PRODUCCION: "1" },
});
process.exit(r.status ?? 1);

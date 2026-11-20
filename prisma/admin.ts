// Da o quita permisos de administración a una cuenta ya registrada.
//
//   npm run admin -- correo@ejemplo.com           hace admin a esa cuenta
//   npm run admin -- correo@ejemplo.com --quitar  le quita el permiso
//   npm run admin                                 lista las cuentas admin
//
// La cuenta tiene que existir antes: regístrate en /signup y luego ejecuta
// esto. Si tenías la sesión abierta, sal y vuelve a entrar (o recarga).
import { config } from "dotenv";
config({ path: ".env.local" });
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const [email, flag] = process.argv.slice(2);

  if (!email) {
    const admins = await db.user.findMany({ where: { isAdmin: true }, select: { email: true, name: true } });
    console.log(admins.length ? admins.map((a) => `· ${a.email} (${a.name})`).join("\n") : "No hay ninguna cuenta admin.");
    return;
  }

  const isAdmin = flag !== "--quitar";
  const user = await db.user.findFirst({ where: { email: { equals: email.trim(), mode: "insensitive" } } });
  if (!user) {
    console.error(`No hay ninguna cuenta con el email ${email}. Regístrate primero en /signup.`);
    process.exitCode = 1;
    return;
  }
  await db.user.update({ where: { id: user.id }, data: { isAdmin } });
  console.log(isAdmin ? `${user.email} ya es admin.` : `${user.email} ya no es admin.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

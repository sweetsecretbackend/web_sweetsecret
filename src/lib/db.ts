import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Prisma sin motor nativo (engineType = "client" en el esquema): se conecta a
// Postgres con `pg`. Funciona igual en local, en Vercel y en cualquier hosting
// Node, sin archivos .node que copiar.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { BOX_TINTS, isHexColor } from "@/lib/catalog";
import { deletePhotoIfUnused, isValidPhotoUrl } from "@/lib/photos";
import type { Prisma } from "@/generated/prisma/client";
import type { ActionResult, BoxInput, CategoryInput, NamedRow, ProductInput, SaveResult } from "@/lib/admin-types";

// Acciones del panel de administración: productos y cajas. Todas comprueban
// que quien llama es admin y validan lo que llega (nunca se fían del
// formulario). Tras cada cambio se revalida la web entera (tienda, portada,
// regalos…).

const DENIED = { ok: false as const, error: "Solo la administración puede hacer esto." };
// Las transacciones van contra una base remota: margen de sobra.
const TX = { timeout: 30000, maxWait: 10000 };

async function isAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  return !!session?.user.isAdmin;
}

// ── Limpieza de lo que llega ──

/** Una línea: sin saltos ni espacios dobles. */
const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
/** Texto largo: conserva los saltos de línea. */
const paragraph = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, max) : "";

/** «12,50» → 12.5; vacío → null; mal escrito → NaN. */
function parsePrice(raw: unknown): number | null {
  const s = String(raw ?? "").replace(/[\s€]/g, "").replace(",", ".");
  if (!s) return null;
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(s)) return NaN;
  return Number(s);
}

const stockOf = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 99999 ? v : null);

function rows(list: unknown, max: number): NamedRow[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((r) => ({ id: typeof r?.id === "string" ? r.id : undefined, name: line(r?.name, max) }))
    .filter((r) => r.name);
}

function photo(v: unknown): string | null | false {
  if (v === null || v === undefined || v === "") return null;
  const url = String(v).trim();
  return isValidPhotoUrl(url) ? url : false;
}

function failure(err: unknown): { ok: false; error: string } {
  if (err instanceof NotFound) return { ok: false, error: err.message };
  console.error("[admin]", err);
  return { ok: false, error: "No se ha podido guardar. Inténtalo de nuevo." };
}

class NotFound extends Error {}

function done() {
  revalidatePath("/", "layout");
}

// ── Productos ──

async function nextProductOrder(tx: Prisma.TransactionClient, categoryId: string) {
  const { _max } = await tx.product.aggregate({ where: { categoryId }, _max: { order: true } });
  return (_max.order ?? -1) + 1;
}

export async function saveProduct(input: ProductInput): Promise<SaveResult> {
  if (!(await isAdmin())) return DENIED;

  const name = line(input?.name, 120);
  if (!name) return { ok: false, error: "Ponle un nombre.", field: "name" };
  const category = await db.category.findUnique({ where: { id: String(input.categoryId ?? "") }, select: { id: true } });
  if (!category) return { ok: false, error: "Elige una categoría.", field: "category" };
  const price = parsePrice(input.price);
  if (price === null || Number.isNaN(price)) return { ok: false, error: "Escribe el precio (por ejemplo 12,50).", field: "price" };
  const stock = stockOf(input.stock);
  if (stock === null) return { ok: false, error: "El stock tiene que ser un número entero, 0 o más.", field: "stock" };
  const imageUrl = photo(input.imageUrl);
  if (imageUrl === false) return { ok: false, error: "La foto no es válida.", field: "image" };
  const variants = rows(input.variants, 60);

  const data = {
    name,
    description: paragraph(input.description, 2000) || null,
    tag: line(input.tag, 40) || null,
    categoryId: category.id,
    price,
    stock,
    isOffer: input.isOffer === true,
    isActive: input.isActive === true,
    imageUrl,
  };

  try {
    let previousImage: string | null = null;
    const id = await db.$transaction(async (tx) => {
      let productId: string;
      if (input.id) {
        const existing = await tx.product.findUnique({ where: { id: input.id }, select: { imageUrl: true, categoryId: true, order: true } });
        if (!existing) throw new NotFound("Ese producto ya no existe.");
        previousImage = existing.imageUrl;
        // Si cambia de categoría, pasa al final de la nueva.
        const order = existing.categoryId === category.id ? existing.order : await nextProductOrder(tx, category.id);
        await tx.product.update({ where: { id: input.id }, data: { ...data, order } });
        productId = input.id;
      } else {
        const created = await tx.product.create({ data: { ...data, order: await nextProductOrder(tx, category.id) } });
        productId = created.id;
      }

      // Variantes: se conservan los ids de las que siguen.
      const current = new Set((await tx.productVariant.findMany({ where: { productId }, select: { id: true } })).map((v) => v.id));
      const kept = variants.filter((v) => v.id && current.has(v.id)).map((v) => v.id!);
      await tx.productVariant.deleteMany({ where: { productId, id: { notIn: kept } } });
      for (const [order, v] of variants.entries()) {
        if (v.id && current.has(v.id)) await tx.productVariant.update({ where: { id: v.id }, data: { name: v.name, order } });
        else await tx.productVariant.create({ data: { productId, name: v.name, order } });
      }
      return productId;
    }, TX);

    if (previousImage && previousImage !== imageUrl) await deletePhotoIfUnused(previousImage);
    done();
    return { ok: true, id };
  } catch (err) {
    return failure(err);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const product = await db.product.findUnique({ where: { id: String(id) }, select: { imageUrl: true } });
  if (!product) return { ok: false, error: "Ese producto ya no existe." };
  // Los pedidos antiguos guardan su copia (nombre, foto, precio): no se pierden.
  await db.product.delete({ where: { id } });
  await deletePhotoIfUnused(product.imageUrl);
  done();
  return { ok: true };
}

export async function setProductFlag(id: string, flag: "isActive" | "isOffer", value: boolean): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  if (flag !== "isActive" && flag !== "isOffer") return { ok: false, error: "Cambio no válido." };
  const { count } = await db.product.updateMany({ where: { id: String(id) }, data: { [flag]: value === true } });
  if (!count) return { ok: false, error: "Ese producto ya no existe." };
  done();
  return { ok: true };
}

/** Sube o baja un producto dentro de su categoría (el orden de la tienda). */
export async function moveProduct(id: string, direction: -1 | 1): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const product = await db.product.findUnique({ where: { id: String(id) }, select: { categoryId: true } });
  if (!product) return { ok: false, error: "Ese producto ya no existe." };
  const list = await db.product.findMany({
    where: { categoryId: product.categoryId },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    select: { id: true },
  });
  const from = list.findIndex((p) => p.id === id);
  const to = from + (direction === -1 ? -1 : 1);
  if (to < 0 || to >= list.length) return { ok: true };
  [list[from], list[to]] = [list[to], list[from]];
  await db.$transaction(list.map((p, order) => db.product.update({ where: { id: p.id }, data: { order } })));
  done();
  return { ok: true };
}

// ── Categorías ──

export async function saveCategory(input: CategoryInput): Promise<SaveResult> {
  if (!(await isAdmin())) return DENIED;
  const name = line(input?.name, 40);
  if (!name) return { ok: false, error: "Ponle un nombre.", field: "name" };
  if (!isHexColor(input.color)) return { ok: false, error: "Elige un color.", field: "color" };
  const data = { name, color: input.color.toLowerCase(), intro: line(input.intro, 120) || null };
  const clash = await db.category.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, ...(input.id ? { id: { not: input.id } } : {}) },
    select: { id: true },
  });
  if (clash) return { ok: false, error: "Ya hay una categoría con ese nombre.", field: "name" };

  try {
    const id = await db.$transaction(async (tx) => {
      if (input.id) {
        const { count } = await tx.category.updateMany({ where: { id: input.id }, data });
        if (!count) throw new NotFound("Esa categoría ya no existe.");
        return input.id;
      }
      const { _max } = await tx.category.aggregate({ _max: { order: true } });
      const slug = await uniqueSlug(name, async (s) => !!(await tx.category.findUnique({ where: { slug: s }, select: { id: true } })), "categoria");
      return (await tx.category.create({ data: { ...data, slug, order: (_max.order ?? -1) + 1 } })).id;
    }, TX);
    done();
    return { ok: true, id };
  } catch (err) {
    return failure(err);
  }
}

/** Solo si está vacía (sus productos se mueven o se borran antes). */
export async function deleteCategory(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const category = await db.category.findUnique({ where: { id: String(id) }, include: { _count: { select: { products: true } } } });
  if (!category) return { ok: false, error: "Esa categoría ya no existe." };
  const n = category._count.products;
  if (n) return { ok: false, error: `Tiene ${n === 1 ? "1 producto" : `${n} productos`}: muévelos a otra categoría o bórralos antes.` };
  await db.category.delete({ where: { id } });
  done();
  return { ok: true };
}

/** Sube o baja una categoría (el orden de la tienda: filtros y tandas). */
export async function moveCategory(id: string, direction: -1 | 1): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const list = await db.category.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const from = list.findIndex((c) => c.id === id);
  if (from === -1) return { ok: false, error: "Esa categoría ya no existe." };
  const to = from + (direction === -1 ? -1 : 1);
  if (to < 0 || to >= list.length) return { ok: true };
  [list[from], list[to]] = [list[to], list[from]];
  await db.$transaction(list.map((c, order) => db.category.update({ where: { id: c.id }, data: { order } })));
  done();
  return { ok: true };
}

// ── Cajas ──

function slugify(name: string) {
  return (
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " y ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
  );
}

/** Dirección libre a partir del nombre («care-y-cozy», «care-y-cozy-2»…). */
async function uniqueSlug(name: string, taken: (slug: string) => Promise<boolean>, fallback: string) {
  const base = slugify(name) || fallback;
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await taken(slug))) return slug;
  }
}

export async function saveBox(input: BoxInput): Promise<SaveResult> {
  if (!(await isAdmin())) return DENIED;

  const name = line(input?.name, 80);
  if (!name) return { ok: false, error: "Ponle un nombre.", field: "name" };
  const price = parsePrice(input.price);
  if (Number.isNaN(price)) return { ok: false, error: "Escribe el precio (por ejemplo 49,90) o déjalo vacío.", field: "price" };
  const stock = stockOf(input.stock);
  if (stock === null) return { ok: false, error: "El stock tiene que ser un número entero, 0 o más.", field: "stock" };
  const imageUrl = photo(input.imageUrl);
  if (imageUrl === false) return { ok: false, error: "La foto no es válida.", field: "image" };
  const tint = Object.hasOwn(BOX_TINTS, input.tint) ? input.tint : "arena";
  const components = (Array.isArray(input.components) ? input.components : [])
    .map((c) => ({
      id: typeof c?.id === "string" ? c.id : undefined,
      name: line(c?.name, 80),
      options: (Array.isArray(c?.options) ? c.options : [])
        .map((o) => ({ id: typeof o?.id === "string" ? o.id : undefined, name: line(o?.name, 80), imageUrl: photo(o?.imageUrl) }))
        .filter((o) => o.name),
    }))
    .filter((c) => c.name);
  if (components.some((c) => c.options.some((o) => o.imageUrl === false)))
    return { ok: false, error: "Alguna foto de las opciones no es válida.", field: "components" };
  const optionPhoto = (o: { imageUrl: string | null | false }) => (o.imageUrl === false ? null : o.imageUrl);

  const data = {
    name,
    occasion: line(input.occasion, 40) || null,
    tagline: line(input.tagline, 160) || null,
    description: paragraph(input.description, 2000) || null,
    price,
    stock,
    allowBackorder: input.allowBackorder === true,
    isOffer: input.isOffer === true,
    tint,
    personalizationEnabled: input.personalizationEnabled === true,
    isActive: input.isActive === true,
    imageUrl,
  };

  try {
    let previousImage: string | null = null;
    // Fotos de opciones que había antes (las que dejen de usarse se borran de R2).
    const previousOptionPhotos: string[] = [];
    const id = await db.$transaction(async (tx) => {
      let boxId: string;
      if (input.id) {
        const existing = await tx.boxType.findUnique({ where: { id: input.id }, select: { imageUrl: true } });
        if (!existing) throw new NotFound("Esa caja ya no existe.");
        previousImage = existing.imageUrl;
        await tx.boxType.update({ where: { id: input.id }, data });
        boxId = input.id;
      } else {
        const { _max } = await tx.boxType.aggregate({ _max: { order: true } });
        const created = await tx.boxType.create({
          data: {
            ...data,
            slug: await uniqueSlug(name, async (s) => !!(await tx.boxType.findUnique({ where: { slug: s }, select: { id: true } })), "caja"),
            order: (_max.order ?? -1) + 1,
          },
        });
        boxId = created.id;
      }

      // Contenido: se conservan los ids de componentes y opciones que siguen
      // (la cesta guarda la opción elegida por id).
      const current = await tx.boxComponent.findMany({ where: { boxTypeId: boxId }, include: { options: { select: { id: true, imageUrl: true } } } });
      for (const c of current) for (const o of c.options) if (o.imageUrl) previousOptionPhotos.push(o.imageUrl);
      const byId = new Map(current.map((c) => [c.id, c]));
      const keptComponents = components.filter((c) => c.id && byId.has(c.id)).map((c) => c.id!);
      await tx.boxComponent.deleteMany({ where: { boxTypeId: boxId, id: { notIn: keptComponents } } });

      for (const [order, c] of components.entries()) {
        const existing = c.id ? byId.get(c.id) : undefined;
        if (!existing) {
          await tx.boxComponent.create({
            data: {
              boxTypeId: boxId,
              name: c.name,
              order,
              options: { create: c.options.map((o, i) => ({ name: o.name, order: i, imageUrl: optionPhoto(o) })) },
            },
          });
          continue;
        }
        await tx.boxComponent.update({ where: { id: existing.id }, data: { name: c.name, order } });
        const ownOptions = new Set(existing.options.map((o) => o.id));
        const keptOptions = c.options.filter((o) => o.id && ownOptions.has(o.id)).map((o) => o.id!);
        await tx.boxComponentOption.deleteMany({ where: { componentId: existing.id, id: { notIn: keptOptions } } });
        for (const [i, o] of c.options.entries()) {
          if (o.id && ownOptions.has(o.id))
            await tx.boxComponentOption.update({ where: { id: o.id }, data: { name: o.name, order: i, imageUrl: optionPhoto(o) } });
          else await tx.boxComponentOption.create({ data: { componentId: existing.id, name: o.name, order: i, imageUrl: optionPhoto(o) } });
        }
      }
      return boxId;
    }, TX);

    if (previousImage && previousImage !== imageUrl) await deletePhotoIfUnused(previousImage);
    for (const url of new Set(previousOptionPhotos)) await deletePhotoIfUnused(url);
    done();
    return { ok: true, id };
  } catch (err) {
    return failure(err);
  }
}

export async function deleteBox(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const box = await db.boxType.findUnique({
    where: { id: String(id) },
    select: { imageUrl: true, components: { select: { options: { select: { imageUrl: true } } } } },
  });
  if (!box) return { ok: false, error: "Esa caja ya no existe." };
  await db.boxType.delete({ where: { id } });
  await deletePhotoIfUnused(box.imageUrl);
  for (const c of box.components) for (const o of c.options) await deletePhotoIfUnused(o.imageUrl);
  done();
  return { ok: true };
}

export async function setBoxFlag(id: string, flag: "isActive" | "isOffer", value: boolean): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  if (flag !== "isActive" && flag !== "isOffer") return { ok: false, error: "Cambio no válido." };
  const { count } = await db.boxType.updateMany({ where: { id: String(id) }, data: { [flag]: value === true } });
  if (!count) return { ok: false, error: "Esa caja ya no existe." };
  done();
  return { ok: true };
}

/** Sube o baja una caja (el orden de /regalos y de la portada). */
export async function moveBox(id: string, direction: -1 | 1): Promise<ActionResult> {
  if (!(await isAdmin())) return DENIED;
  const list = await db.boxType.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const from = list.findIndex((b) => b.id === id);
  if (from === -1) return { ok: false, error: "Esa caja ya no existe." };
  const to = from + (direction === -1 ? -1 : 1);
  if (to < 0 || to >= list.length) return { ok: true };
  [list[from], list[to]] = [list[to], list[from]];
  await db.$transaction(list.map((b, order) => db.boxType.update({ where: { id: b.id }, data: { order } })));
  done();
  return { ok: true };
}

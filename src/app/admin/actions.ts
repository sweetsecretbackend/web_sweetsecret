"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { uploadProductImage } from "@/lib/r2";

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) throw new Error("No autenticado.");
  if (!session.user.isAdmin) throw new Error("No autorizado.");

  return session;
}

function resolveCategory(formData: FormData): string | null {
  const selected = formData.get("category") as string;
  if (selected === "__new__") {
    const newCategory = (formData.get("newCategory") as string)?.trim();
    return newCategory || null;
  }
  return selected || null;
}

export async function createProduct(formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = resolveCategory(formData);
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const isActive = formData.get("status") !== "draft";
  const imageFile = formData.get("image") as File | null;

  let imageUrl: string | null = null;
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadProductImage(imageFile);
  }

  await db.product.create({
    data: { name, description, category, price, stock, isActive, imageUrl },
  });

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateProduct(productId: string, formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = resolveCategory(formData);
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const isActive = formData.get("status") !== "draft";
  const imageFile = formData.get("image") as File | null;

  const data: Prisma.ProductUpdateInput = {
    name,
    description,
    category,
    price,
    stock,
    isActive,
  };

  if (imageFile && imageFile.size > 0) {
    data.imageUrl = await uploadProductImage(imageFile);
  }

  await db.product.update({ where: { id: productId }, data });

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function deleteProduct(productId: string) {
  await requireAdmin();

  try {
    await db.product.delete({ where: { id: productId } });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2003"
    ) {
      throw new Error(
        "No se puede eliminar: este producto tiene pedidos asociados. Márcalo como Borrador en su lugar.",
      );
    }
    throw err;
  }

  revalidatePath("/admin");
  revalidatePath("/");
}

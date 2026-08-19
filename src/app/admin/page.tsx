import { db } from "@/lib/db";
import { serializeBoxType } from "@/lib/serialize";

export default async function AdminCatalogPage() {
  let boxTypes: Awaited<ReturnType<typeof fetchBoxTypes>> = [];
  let error: string | null = null;

  try {
    boxTypes = await fetchBoxTypes();
  } catch (err) {
    error = err instanceof Error ? err.message : "Error desconocido";
  }

  return (
    <div>
      <h1 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#40382d]">
        Catálogo
      </h1>
      <p className="mt-1 text-sm text-[#8a7a6a]">
        El catálogo pasó de productos sueltos a cajas semi-personalizables.
        Esta pantalla es de solo lectura por ahora — la edición de cajas,
        ingredientes y opciones desde aquí llega en la próxima fase.
      </p>

      {error && (
        <p className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          No se pudo cargar el catálogo: {error}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {boxTypes.map((box) => (
          <div
            key={box.id}
            className="rounded-2xl border border-[#e4dbd3] bg-[#fffefa] p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#40382d]">
                {box.name}
              </h2>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                  box.isActive
                    ? "bg-[#dcecdc] text-[#3f6b45]"
                    : "bg-[#f0e6da] text-[#8a7355]"
                }`}
              >
                {box.isActive ? "Publicada" : "Borrador"}
              </span>
            </div>
            {box.tagline && (
              <p className="mt-1 text-sm text-[#8a7a6a]">{box.tagline}</p>
            )}
            <p className="mt-3 text-sm text-[#514539]">
              Desde <span className="font-semibold">{box.basePrice.toFixed(2)} €</span>
            </p>
            <p className="mt-1 text-xs text-[#a99486]">
              {box._count.slots} slot{box._count.slots === 1 ? "" : "s"}{" "}
              configurable{box._count.slots === 1 ? "" : "s"} · {box._count.includes}{" "}
              incluido{box._count.includes === 1 ? "" : "s"} fijo
              {box._count.includes === 1 ? "" : "s"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

async function fetchBoxTypes() {
  const boxTypes = await db.boxType.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { slots: true, includes: true } } },
  });
  return boxTypes.map((b) => ({ ...serializeBoxType(b), _count: b._count }));
}

import { Check, Plus } from "lucide-react";

// Franja bajo «Añadir a la cesta» en las fichas con opciones: confirma lo que
// se acaba de añadir y ofrece preparar otro igual con otra elección (cada
// elección es su propia línea en la cesta). Se despliega y se pliega sola.
export function AddedNotice({
  title,
  detail,
  action,
  onAction,
}: {
  title: string;
  detail: string | null;
  action: string;
  onAction: () => void;
}) {
  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-salida)] ${detail ? "grid-rows-[1fr] opacity-100" : "-mt-5 grid-rows-[0fr] opacity-0"}`}
    >
      <div className="overflow-hidden" inert={!detail}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-crema px-4 py-3.5 md:px-5 md:py-4">
          <p className="flex min-w-0 items-start gap-2.5 text-[14px] md:text-[15px]">
            <Check aria-hidden strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
            <span className="min-w-0">
              {title}
              <span className="block text-[13px] text-tinta-suave">{detail}</span>
            </span>
          </p>
          <button
            type="button"
            onClick={onAction}
            className="flex items-center gap-1.5 text-[14px] font-medium underline decoration-tinta/30 underline-offset-4 transition-colors hover:decoration-tinta md:text-[15px]"
          >
            <Plus aria-hidden className="size-3.5" strokeWidth={2} />
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}

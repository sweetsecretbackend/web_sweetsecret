import Image from "next/image";
import type { ReactNode } from "react";

export function AuthSplitLayout({
  children,
  imageSrc,
}: {
  children: ReactNode;
  imageSrc: string;
}) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <div className="relative hidden overflow-hidden rounded-r-[180px_70%] md:block md:w-[42%]">
        <Image
          src={imageSrc}
          alt="Productos Sweet Secret"
          fill
          priority
          sizes="46vw"
          className="object-cover"
        />
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 py-16">
        {children}
      </div>
    </div>
  );
}

import type { ElementType, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Props = {
  /** Numero de la seccion, se pinta como "01". */
  numero?: string;
  children: ReactNode;
  className?: string;
  as?: ElementType;
  id?: string;
};

/**
 * Eyebrow del diseno disruptivo: una pastilla con punto de color que late,
 * numero de seccion y el texto que ya existia. Numero y punto son
 * decorativos.
 */
export function Etiqueta({ numero, children, className, as: Tag = "p", id }: Props) {
  return (
    <Tag
      id={id}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-tinta/15 bg-tinta/[0.04] py-1.5 pr-4 pl-3 text-[0.7rem] tracking-[0.18em] text-tinta/70 uppercase md:text-xs",
        className,
      )}
    >
      <span aria-hidden className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-rojo/60 motion-reduce:hidden" />
        <span className="relative size-2 rounded-full bg-rojo" />
      </span>
      {numero ? (
        <span aria-hidden className="text-tinta">
          {numero}
          <span className="text-tinta/30"> /</span>
        </span>
      ) : null}
      <span>{children}</span>
    </Tag>
  );
}

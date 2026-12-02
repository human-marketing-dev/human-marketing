import type { ElementType, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Props = {
  /** Numero de la seccion, se pinta como "(01)". */
  numero?: string;
  children: ReactNode;
  className?: string;
  as?: ElementType;
  id?: string;
};

/**
 * Eyebrow numerado del diseno disruptivo: "(01) —— Nuestros servicios".
 * El numero y la linea son decorativos; el texto es el que ya existia.
 */
export function Etiqueta({ numero, children, className, as: Tag = "p", id }: Props) {
  return (
    <Tag
      id={id}
      className={cn(
        "flex items-center gap-3 text-xs tracking-[0.22em] text-tinta/60 uppercase md:text-sm",
        className,
      )}
    >
      {numero ? (
        <>
          <span aria-hidden className="text-tinta">
            ({numero})
          </span>
          <span aria-hidden className="h-px w-8 bg-current md:w-12" />
        </>
      ) : null}
      <span>{children}</span>
    </Tag>
  );
}

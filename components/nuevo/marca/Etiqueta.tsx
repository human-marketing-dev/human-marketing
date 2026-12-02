import type { ElementType, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Props = {
  /** Ya no se pinta: se conserva para no romper a quien lo pase. */
  numero?: string;
  children: ReactNode;
  className?: string;
  as?: ElementType;
  id?: string;
};

/**
 * Eyebrow de seccion: texto chico en mayusculas con un punto de color.
 * Sin caja y sin numero.
 */
export function Etiqueta({ children, className, as: Tag = "p", id }: Props) {
  return (
    <Tag
      id={id}
      className={cn(
        "inline-flex items-center gap-2.5 text-xs tracking-[0.2em] text-tinta/65 uppercase md:text-sm",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-rojo" />
      <span>{children}</span>
    </Tag>
  );
}

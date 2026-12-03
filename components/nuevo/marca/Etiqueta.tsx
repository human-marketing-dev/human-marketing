import type { ElementType, ReactNode } from "react";

import { IconoMarca } from "@/components/nuevo/marca/IconoMarca";
import { cn } from "@/lib/utils";

type Props = {
  /** Ya no se pinta: se conserva para no romper a quien lo pase. */
  numero?: string;
  children: ReactNode;
  className?: string;
  as?: ElementType;
  id?: string;
  /** Sobre un fondo del color de la tinta (bloque invertido). */
  contraste?: boolean;
};

/**
 * Eyebrow de seccion: texto chico en mayusculas con la carita de Human.
 * Sin caja y sin numero.
 */
export function Etiqueta({ children, className, as: Tag = "p", id, contraste = false }: Props) {
  return (
    <Tag
      id={id}
      className={cn(
        "inline-flex items-center gap-2.5 text-xs tracking-[0.2em] text-tinta/65 uppercase md:text-sm",
        className,
      )}
    >
      <IconoMarca icono="cara" contraste={contraste} className="h-[1.15em] w-auto shrink-0" />
      <span>{children}</span>
    </Tag>
  );
}

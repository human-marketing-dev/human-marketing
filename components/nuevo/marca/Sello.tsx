import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Sello circular con texto que gira alrededor de una flecha. Es un atajo al
 * formulario: el nombre accesible lo da aria-label, el texto en circulo es
 * decorativo.
 */
export function Sello({
  href = "/nuevo#contacto",
  texto = "Cotizar un servicio • Human Marketing® • ",
  className,
}: {
  href?: string;
  texto?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Cotizar un servicio"
      className={cn(
        "group/sello relative flex size-28 items-center justify-center rounded-full bg-papel text-tinta shadow-[0_0_0_6px_var(--papel)] md:size-36",
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        className="animate-giro absolute inset-0 size-full [animation-duration:14s] group-hover/sello:[animation-duration:5s]"
      >
        <defs>
          <path id="sello-circulo" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-current text-[9.4px] tracking-[0.12em] uppercase">
          <textPath href="#sello-circulo" textLength="236">
            {texto}
          </textPath>
        </text>
      </svg>
      <span
        aria-hidden
        className="franjas flex size-12 items-center justify-center rounded-full text-white transition-transform duration-500 group-hover/sello:scale-110 md:size-16"
      >
        <ArrowUpRight className="size-6 drop-shadow transition-transform duration-500 group-hover/sello:rotate-45 md:size-7" />
      </span>
    </Link>
  );
}

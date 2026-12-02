import { IconoMarca } from "@/components/marca/IconoMarca";
import { Marquee } from "@/components/ui/cinematic-logo-cloud-utils/marquee";
import { cn } from "@/lib/utils";

const PIEZAS = Array.from({ length: 6 });

/**
 * Cinta decorativa con el nombre de la marca y la mano, ladeada. Es un
 * separador visual entre bloques, no contenido: va entera en aria-hidden.
 */
export function BandaMarca({
  className,
  invertida = false,
}: {
  className?: string;
  /** Cinta oscura con texto claro (por defecto es clara). */
  invertida?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn("relative z-10 overflow-hidden py-6 md:py-10", className)}
    >
      <div
        className={cn(
          "-mx-4 -rotate-2",
          invertida ? "bg-papel text-tinta" : "bg-tinta text-papel",
        )}
      >
        <div className="franjas-h h-1.5 md:h-2" />
        <div className="py-3 md:py-4">
        <Marquee speed={35} pauseOnHover={false}>
          {PIEZAS.map((_, i) => (
            <span
              key={i}
              className="display flex shrink-0 items-center gap-10 text-4xl md:gap-14 md:text-7xl"
            >
              Human Marketing®
              <IconoMarca
                icono="mano"
                contraste={!invertida}
                className="h-10 w-auto md:h-16"
              />
            </span>
          ))}
        </Marquee>
        </div>
        <div className="franjas-h h-1.5 md:h-2" />
      </div>
    </div>
  );
}

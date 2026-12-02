import { IconoMarca } from "@/components/nuevo/marca/IconoMarca";
import { Marquee } from "@/components/nuevo/ui/cinematic-logo-cloud-utils/marquee";
import { cn } from "@/lib/utils";

const PIEZAS = Array.from({ length: 6 });

function Cinta({
  oscura,
  reversa = false,
  icono,
  className,
}: {
  oscura: boolean;
  reversa?: boolean;
  icono: "mano" | "cara";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "-mx-6 [grid-area:1/1]",
        oscura ? "bg-tinta text-papel" : "bg-papel text-tinta ring-1 ring-tinta/15",
        className,
      )}
    >
      <div className="franjas-h h-1.5 md:h-2" />
      <div className="py-3 md:py-4">
        <Marquee speed={reversa ? 42 : 35} reverse={reversa} pauseOnHover={false}>
          {PIEZAS.map((_, i) => (
            <span
              key={i}
              className="display flex shrink-0 items-center gap-10 py-[0.12em] text-4xl !leading-[1] md:gap-14 md:text-7xl"
            >
              Human Marketing®
              <IconoMarca icono={icono} contraste={oscura} className="h-10 w-auto md:h-16" />
            </span>
          ))}
        </Marquee>
      </div>
      <div className="franjas-h h-1.5 md:h-2" />
    </div>
  );
}

/**
 * Dos cintas cruzadas en X con el nombre de la marca, corriendo en sentidos
 * opuestos. Separador visual entre bloques, no contenido: va en aria-hidden.
 */
export function BandaMarca({
  className,
  invertida = false,
}: {
  className?: string;
  /** Intercambia cual cinta va al frente (la oscura o la clara). */
  invertida?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn("relative z-10 grid items-center overflow-hidden py-16 md:py-28", className)}
    >
      <Cinta oscura={invertida} reversa icono="cara" className="rotate-3 opacity-90" />
      <Cinta oscura={!invertida} icono="mano" className="-rotate-2" />
    </div>
  );
}

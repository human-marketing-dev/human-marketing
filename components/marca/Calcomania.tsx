import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Forma = "pastilla" | "estrella" | "bandera";

// Estrella de 12 picos como clip-path: sin SVG extra y escala con el texto.
const ESTRELLA = (() => {
  const puntos: string[] = [];
  const picos = 12;
  for (let i = 0; i < picos * 2; i++) {
    const r = i % 2 === 0 ? 50 : 40;
    const a = (Math.PI * i) / picos - Math.PI / 2;
    puntos.push(`${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`);
  }
  return `polygon(${puntos.join(",")})`;
})();

/**
 * Calcomania ladeada que se pega sobre los titulares gigantes. Solo repite
 * datos que ya estan en el texto de la seccion, por eso va en aria-hidden.
 */
export function Calcomania({
  forma = "pastilla",
  fondo,
  giro = -8,
  className,
  style,
  children,
}: {
  forma?: Forma;
  /** Color de la calcomania. El del texto va en className. */
  fondo: string;
  /** Grados de inclinacion. */
  giro?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden
      style={{
        ["--giro" as string]: `${giro}deg`,
        backgroundColor: forma === "estrella" ? undefined : fondo,
        ...style,
      }}
      className={cn(
        "calcomania pointer-events-auto absolute z-10 flex items-center justify-center text-center leading-[1.05] tracking-tight select-none",
        forma === "pastilla" && "rounded-full px-4 py-2 md:px-6 md:py-3",
        forma === "bandera" && "rounded-[0.6rem] px-4 py-2 [clip-path:polygon(0_0,100%_6%,96%_100%,3%_92%)] md:px-7 md:py-3",
        forma === "estrella" && "aspect-square p-4",
        className,
      )}
    >
      {forma === "estrella" ? (
        <span
          className="absolute inset-0"
          style={{ clipPath: ESTRELLA, backgroundColor: fondo }}
        />
      ) : null}
      <span className={cn(forma === "estrella" && "relative")}>{children}</span>
    </span>
  );
}

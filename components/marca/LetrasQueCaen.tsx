"use client";

import Image from "next/image";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Ancho total del logotipo C en px de origen. */
const ANCHO = 4392;
const ALTO = 594;

/**
 * Piezas del logotipo C recortadas por los huecos entre letras (ver
 * public/logos/letras). Algunas letras que se tocan van juntas ("ket",
 * "ng"). Las posiciones son las del archivo original, asi el logotipo se ve
 * completo y exacto antes de caer.
 */
const PIEZAS: [number, number][] = [
  [0, 345], [385, 648], [687, 1122], [1147, 1443], [1466, 1729],
  [1955, 2372], [2396, 2693], [2717, 2916], [2945, 3707], [3731, 3788], [3824, 4392],
];
/**
 * Donde termina la tinta de cada pieza, como fraccion de su alto. Todas
 * comparten el alto del logotipo (que incluye el rabito de la g), asi que las
 * letras sin descendente caen ese hueco extra para tocar el piso.
 */
const TINTA = [0.734, 0.746, 0.734, 0.747, 0.734, 0.734, 0.747, 0.734, 0.746, 0.734, 1];

/** Pseudoaleatorio fijo por indice: igual en servidor y cliente. */
function azar(i: number, semilla: number) {
  const x = Math.sin((i + 2) * 12.9898 + semilla * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Medidas = { caida: number; anchoC: number; anchoB: number };

/**
 * El logotipo del footer esta completo arriba de su caja; al llegar a la
 * seccion, las piezas se sueltan y caen al piso con gravedad: aceleran,
 * rebotan dos veces y quedan ladeadas en el piso.
 * Decorativo: va en aria-hidden.
 */
export function LetrasQueCaen({ className }: { className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const fila = useRef<HTMLDivElement>(null);
  const filaC = useRef<HTMLDivElement>(null);
  const visible = useInView(caja, { once: true, amount: 0.85 });
  const reduce = useReducedMotion();
  const [m, setM] = useState<Medidas | null>(null);

  useEffect(() => {
    const c = caja.current;
    const f = fila.current;
    const fc = filaC.current;
    if (!c || !f || !fc) return;
    const medir = () => {
      const piso = c.clientHeight - parseFloat(getComputedStyle(c).paddingBottom);
      setM({
        caida: Math.max(0, piso - (f.offsetTop + f.offsetHeight)),
        anchoC: fc.offsetWidth,
        anchoB: f.offsetWidth - fc.offsetWidth,
      });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const soltar = visible && !reduce && m !== null;

  /** Animacion de caida para una pieza de `anchoPx` de ancho. */
  const caida = (i: number, anchoPx: number, hueco = 0) => {
    if (!m) return {};
    const d = m.caida + hueco;
    // Ladeo final: las piezas angostas se ladean mas que las anchas, y se
    // compensa la altura para que la esquina no cruce el piso.
    const maxGiro = Math.min(22, (60 / Math.max(anchoPx, 1)) * 22);
    const giro = (azar(i, 5) - 0.5) * 2 * maxGiro;
    const alza = (anchoPx / 2) * Math.sin((Math.abs(giro) * Math.PI) / 180);
    const reposo = d - alza;
    const rebote1 = Math.min(d * 0.22, 70);
    const rebote2 = rebote1 * 0.3;
    const deriva = (azar(i, 7) - 0.5) * 16;
    const retraso = azar(i, 3) * 0.35 + (i + 1) * 0.025;
    return {
      y: [0, reposo, reposo - rebote1, reposo, reposo - rebote2, reposo],
      x: [0, deriva * 0.6, deriva * 0.85, deriva, deriva, deriva],
      rotate: [0, giro * 0.4, giro * 0.8, giro, giro, giro],
      transition: {
        duration: 1.25,
        delay: retraso,
        times: [0, 0.42, 0.62, 0.78, 0.89, 1],
        ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
      },
    };
  };

  return (
    <div
      ref={caja}
      aria-hidden
      className={cn(
        "relative overflow-hidden rounded-sm border border-white/10 bg-white/[0.02] px-[3%] pt-[3%] pb-[3%]",
        className,
      )}
    >
      <div ref={fila} className="flex items-end gap-[1.5%]">
        <motion.div
          className="w-[15.3%] shrink-0 origin-bottom"
          animate={soltar ? caida(-1, m!.anchoB) : undefined}
        >
          <Image
            src="/logos/Logo_human_marketing_B.webp"
            alt=""
            width={581}
            height={423}
            sizes="15vw"
            draggable={false}
            className="pointer-events-none h-auto w-full"
          />
        </motion.div>

        <div ref={filaC} className="relative min-w-0 flex-1" style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}>
          {PIEZAS.map(([a, b], i) => (
            <motion.div
              key={a}
              className="absolute top-0 h-full origin-bottom"
              style={{ left: `${(a / ANCHO) * 100}%`, width: `${((b - a) / ANCHO) * 100}%` }}
              animate={
                soltar
                  ? caida(i, ((b - a) / ANCHO) * m!.anchoC, (1 - TINTA[i]) * (m!.anchoC * ALTO) / ANCHO)
                  : undefined
              }
                >
              <Image
                src={`/logos/letras/hm-${String(i).padStart(2, "0")}.webp`}
                alt=""
                width={b - a}
                height={ALTO}
                sizes="10vw"
                draggable={false}
                className="pointer-events-none h-full w-full invert"
              />
            </motion.div>
          ))}
        </div>
      </div>
      {/* Hueco bajo el logotipo: es el espacio por donde cae. */}
      <div className="h-[clamp(7rem,18vw,17rem)]" />
    </div>
  );
}

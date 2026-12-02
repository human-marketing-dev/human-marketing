"use client";

import Image from "next/image";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";

import { cn } from "@/lib/utils";

/** Ancho total del logotipo C en px de origen. */
const ANCHO = 4392;
const ALTO = 594;

/**
 * Piezas del logotipo C recortadas por los huecos entre letras (ver
 * public/logos/letras). Algunas letras que se tocan quedan juntas ("ket",
 * "ng"). Las posiciones son las del archivo original, asi el logotipo
 * aterriza exacto.
 */
const PIEZAS: [number, number][] = [
  [0, 345], [385, 648], [687, 1122], [1147, 1443], [1466, 1729],
  [1955, 2372], [2396, 2693], [2717, 2916], [2945, 3707], [3731, 3788], [3824, 4392],
];

/** Pseudoaleatorio fijo por indice: igual en servidor y cliente. */
function azar(i: number, semilla: number) {
  const x = Math.sin(i * 12.9898 + semilla * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * El wordmark del footer cae letra por letra dentro de su caja cuando la
 * seccion entra en pantalla: rebota, se asienta y se puede arrastrar (vuelve
 * a su lugar al soltarla). Decorativo: va en aria-hidden.
 */
export function LetrasQueCaen({ className }: { className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const visible = useInView(caja, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const caer = visible || reduce;

  const pieza = (i: number) => ({
    oculto: {
      y: "-320%",
      rotate: (azar(i, 1) - 0.5) * 70,
      opacity: 0,
    },
    abajo: (() => {
      // Caida con gravedad y rebotes que nunca cruzan el piso de la caja:
      // tramos ease-in al bajar y ease-out al subir.
      const retraso = 0.1 + Math.max(0, i) * 0.07 + azar(i, 3) * 0.18;
      const giro = (azar(i, 5) - 0.5) * 14;
      return {
        y: ["-320%", "0%", "-16%", "0%", "-4%", "0%"],
        rotate: [(azar(i, 1) - 0.5) * 70, giro, giro * 0.5, -giro * 0.2, 0, 0],
        opacity: [0, 1, 1, 1, 1, 1],
        transition: reduce
          ? { duration: 0 }
          : {
              duration: 1.15 + azar(i, 2) * 0.25,
              delay: retraso,
              times: [0, 0.48, 0.66, 0.8, 0.91, 1],
              ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
            },
      };
    })(),
  });

  return (
    <div
      ref={caja}
      aria-hidden
      className={cn(
        "relative overflow-hidden rounded-sm border border-white/10 bg-white/[0.02] px-[3%] pt-[9%] pb-[3%]",
        className,
      )}
    >
      <div className="flex items-end gap-[1.5%]">
        <motion.div
          className="w-[15.3%] shrink-0 cursor-grab active:cursor-grabbing"
          variants={pieza(-1)}
          initial="oculto"
          animate={caer ? "abajo" : "oculto"}
          drag
          dragConstraints={caja}
          dragSnapToOrigin
          dragElastic={0.25}
          whileDrag={{ scale: 1.05, rotate: -6 }}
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

        <div className="relative min-w-0 flex-1" style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}>
          {PIEZAS.map(([a, b], i) => (
            <motion.div
              key={a}
              className="absolute top-0 h-full cursor-grab active:cursor-grabbing"
              style={{ left: `${(a / ANCHO) * 100}%`, width: `${((b - a) / ANCHO) * 100}%` }}
              variants={pieza(i)}
              initial="oculto"
              animate={caer ? "abajo" : "oculto"}
              drag
              dragConstraints={caja}
              dragSnapToOrigin
              dragElastic={0.25}
              whileDrag={{ scale: 1.08, rotate: (azar(i, 4) - 0.5) * 20 }}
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
    </div>
  );
}

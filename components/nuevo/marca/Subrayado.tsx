"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TRAZOS = {
  // Linea ondulada hecha a mano.
  onda: ["M2 9 C 14 2, 22 14, 34 7 S 56 2, 68 8 S 90 14, 102 6 S 124 2, 138 8 S 160 13, 172 6 S 190 3, 198 7"],
  // Dos pasadas de marcador, la segunda mas corta.
  marcador: ["M3 6 C 50 2, 120 3, 197 5", "M12 12 C 70 9, 130 10, 188 12"],
} as const;

/**
 * Palabra subrayada a mano con un trazo de color que se dibuja al entrar en
 * pantalla. El trazo es decorativo; el texto no cambia.
 */
export function Subrayado({
  children,
  color = "#dc015b",
  trazo = "onda",
  className,
}: {
  children: ReactNode;
  color?: string;
  trazo?: keyof typeof TRAZOS;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative inline whitespace-nowrap", className)}>
      {children}
      <svg
        aria-hidden
        viewBox="0 0 200 16"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-[0.28em] left-0 h-[0.32em] w-full overflow-visible"
      >
        {TRAZOS[trazo].map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={3.4}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: 0.2 + i * 0.35 }}
          />
        ))}
      </svg>
    </span>
  );
}

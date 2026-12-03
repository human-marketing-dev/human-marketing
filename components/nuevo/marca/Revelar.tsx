"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * Entrada al hacer scroll: el bloque sube desde abajo de una mascara y se
 * enfoca. Se anima el bloque completo (no letra por letra) para no romper el
 * texto en degradado, que usa background-clip: text.
 */
export function Revelar({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={cn("inline-block", className)}
      initial={reduce ? false : { y: "45%", opacity: 0, filter: "blur(18px)", clipPath: "inset(0% 0% 100% 0%)" }}
      whileInView={{ y: "0%", opacity: 1, filter: "blur(0px)", clipPath: "inset(-10% -5% -20% -5%)" }}
      viewport={{ once: false, margin: "-12% 0px" }}
      transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.span>
  );
}

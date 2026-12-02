"use client";

import Image from "next/image";
import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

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

/** Fisica, en px y segundos. */
const GRAVEDAD = 3200;
const REBOTE = 0.32;
const FRICCION_PISO = 6;
const AIRE = 0.6;

/** Pseudoaleatorio fijo por indice: igual en servidor y cliente. */
function azar(i: number, semilla: number) {
  const x = Math.sin((i + 2) * 12.9898 + semilla * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Cuerpo = {
  el: HTMLDivElement;
  /** Desplazamiento desde su lugar original en el logotipo. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  /** Caja original relativa a la caja contenedora. */
  izq: number;
  arriba: number;
  ancho: number;
  alto: number;
  /** Alto de tinta real: hasta donde puede bajar sin cruzar el piso. */
  tinta: number;
  /** Ladeo con el que se queda en el piso. */
  ladeo: number;
  soltarEn: number;
  agarrado: boolean;
};

/**
 * El logotipo del footer esta completo dentro de su caja. Al llegar a la
 * seccion las piezas se sueltan y caen al piso con gravedad; luego se pueden
 * agarrar, arrastrar y aventar, y vuelven a caer. Fisica propia en un solo
 * requestAnimationFrame: gravedad, rebote, friccion con el piso y paredes.
 * Decorativo: va en aria-hidden.
 */
export function LetrasQueCaen({ className }: { className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const piezas = useRef<(HTMLDivElement | null)[]>([]);
  const cuerpos = useRef<Cuerpo[]>([]);
  const arrastre = useRef<{ c: Cuerpo; dx: number; dy: number; px: number; py: number; t: number } | null>(null);
  const visible = useInView(caja, { once: true, amount: 0.85 });
  const reduce = useReducedMotion();
  const activo = useRef(false);

  // Medir: posicion original de cada pieza dentro de la caja.
  useEffect(() => {
    const c = caja.current;
    if (!c) return;
    const medir = () => {
      const base = c.getBoundingClientRect();
      const previos = cuerpos.current;
      cuerpos.current = piezas.current.flatMap((el, i) => {
        if (!el) return [];
        // Se mide sin la transformacion actual.
        const t = el.style.transform;
        el.style.transform = "none";
        const r = el.getBoundingClientRect();
        el.style.transform = t;
        const tinta = i === 0 ? r.height : r.height * TINTA[i - 1];
        const ladeoMax = Math.min(20, (55 / Math.max(r.width, 1)) * 20);
        const prev = previos[i];
        return [{
          el,
          x: prev?.x ?? 0,
          y: prev?.y ?? 0,
          vx: 0,
          vy: 0,
          rot: prev?.rot ?? 0,
          vrot: 0,
          izq: r.left - base.left,
          arriba: r.top - base.top,
          ancho: r.width,
          alto: r.height,
          tinta,
          ladeo: (azar(i, 5) - 0.5) * 2 * ladeoMax,
          soltarEn: azar(i, 3) * 0.35 + i * 0.03,
          agarrado: false,
        }];
      });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  // Simulacion.
  useEffect(() => {
    if (!visible || reduce) return;
    activo.current = true;
    let raf = 0;
    let previo = performance.now();
    const inicio = previo;
    const paso = (ahora: number) => {
      const dt = Math.min(1 / 30, (ahora - previo) / 1000);
      previo = ahora;
      const c = caja.current;
      if (!c) return;
      const anchoCaja = c.clientWidth;
      const piso = c.clientHeight;
      const t = (ahora - inicio) / 1000;
      for (const b of cuerpos.current) {
        if (t < b.soltarEn) continue;
        if (!b.agarrado) {
          b.vy += GRAVEDAD * dt;
          b.vx *= Math.exp(-AIRE * dt);
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.rot += b.vrot * dt;
          b.vrot *= Math.exp(-1.5 * dt);
          // Piso: la tinta toca el borde inferior de la caja.
          const sobra = (b.ancho / 2) * Math.abs(Math.sin((b.rot * Math.PI) / 180));
          const limite = piso - (b.arriba + b.tinta) - sobra - 2;
          if (b.y > limite) {
            b.y = limite;
            if (Math.abs(b.vy) > 120) {
              b.vy = -b.vy * REBOTE;
              b.vrot += (b.ladeo - b.rot) * 2 + b.vx * 0.05;
            } else {
              b.vy = 0;
            }
            b.vx *= Math.exp(-FRICCION_PISO * dt);
            // En el piso se acomoda hacia su ladeo de reposo.
            b.rot += (b.ladeo - b.rot) * (1 - Math.exp(-5 * dt));
            b.vrot *= Math.exp(-8 * dt);
          }
          // Paredes y techo.
          const minX = -b.izq;
          const maxX = anchoCaja - b.izq - b.ancho;
          if (b.x < minX) { b.x = minX; b.vx = Math.abs(b.vx) * 0.5; b.vrot *= -0.5; }
          if (b.x > maxX) { b.x = maxX; b.vx = -Math.abs(b.vx) * 0.5; b.vrot *= -0.5; }
          const minY = -b.arriba;
          if (b.y < minY) { b.y = minY; b.vy = Math.abs(b.vy) * 0.3; }
        }
        b.el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) rotate(${b.rot.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [visible, reduce]);

  // Eventos delegados en la caja: cada pieza lleva data-pieza con su indice.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const objetivo = (e.target as HTMLElement).closest<HTMLElement>("[data-pieza]");
    if (!objetivo || !activo.current) return;
    const b = cuerpos.current[Number(objetivo.dataset.pieza)];
    if (!b) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    b.agarrado = true;
    b.vx = 0;
    b.vy = 0;
    arrastre.current = { c: b, dx: e.clientX - b.x, dy: e.clientY - b.y, px: e.clientX, py: e.clientY, t: e.timeStamp };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const a = arrastre.current;
    if (!a) return;
    const dt = Math.max(1, e.timeStamp - a.t) / 1000;
    // Velocidad suavizada para poder aventar la pieza al soltarla.
    a.c.vx = a.c.vx * 0.6 + ((e.clientX - a.px) / dt) * 0.4;
    a.c.vy = a.c.vy * 0.6 + ((e.clientY - a.py) / dt) * 0.4;
    a.c.x = e.clientX - a.dx;
    a.c.y = e.clientY - a.dy;
    a.c.rot += a.c.vx * 0.004 - a.c.rot * 0.05;
    a.px = e.clientX;
    a.py = e.clientY;
    a.t = e.timeStamp;
  };
  const soltar = () => {
    const a = arrastre.current;
    if (!a) return;
    a.c.agarrado = false;
    a.c.vx = Math.max(-2500, Math.min(2500, a.c.vx));
    a.c.vy = Math.max(-2500, Math.min(2500, a.c.vy));
    a.c.vrot = a.c.vx * 0.15;
    arrastre.current = null;
  };

  return (
    <div
      ref={caja}
      aria-hidden
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={soltar}
      onPointerCancel={soltar}
      className={cn(
        "relative touch-pan-y overflow-hidden border border-white/10 bg-white/[0.02] px-[3%] pt-[3%] select-none",
        className,
      )}
    >
      <div className="flex items-end gap-[1.5%]">
        <div
          ref={(el) => {
            piezas.current[0] = el;
          }}
          data-pieza={0}
          className="w-[15.3%] shrink-0 cursor-grab touch-none will-change-transform active:cursor-grabbing"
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
        </div>

        <div className="relative min-w-0 flex-1" style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}>
          {PIEZAS.map(([a, b], i) => (
            <div
              key={a}
              ref={(el) => {
                piezas.current[i + 1] = el;
              }}
              data-pieza={i + 1}
              className="absolute top-0 h-full cursor-grab touch-none will-change-transform active:cursor-grabbing"
              style={{ left: `${(a / ANCHO) * 100}%`, width: `${((b - a) / ANCHO) * 100}%` }}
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
            </div>
          ))}
        </div>
      </div>
      {/* Hueco bajo el logotipo: es el espacio por donde cae. */}
      <div className="h-[clamp(8rem,20vw,19rem)]" />
    </div>
  );
}

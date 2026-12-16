"use client";

import Image from "next/image";
import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/** Ancho y alto de la palabra del logotipo oficial (sin franjas), en px
 *  de origen (public/logos/human-marketing-logo-negro.webp). */
const ANCHO = 1769;
const ALTO = 239;

/**
 * Piezas de la palabra del logotipo recortadas por los huecos entre letras (ver
 * public/logos/letras). Algunas letras que se tocan van juntas ("ket",
 * "ng"). Las posiciones son las del archivo original, asi el logotipo se ve
 * completo y exacto antes de caer.
 */
const PIEZAS: [number, number][] = [
  [0, 140], [155, 262], [277, 453], [462, 582], [591, 697],
  [787, 956], [965, 1085], [1094, 1175], [1186, 1493], [1503, 1526], [1540, 1769],
];
/**
 * Donde termina la tinta de cada pieza, como fraccion de su alto. Todas
 * comparten el alto del logotipo (que incluye el rabito de la g), asi que las
 * letras sin descendente caen ese hueco extra para tocar el piso.
 */
const TINTA = [0.736, 0.749, 0.736, 0.749, 0.736, 0.736, 0.749, 0.736, 0.749, 0.736, 1];
/** Donde empieza la tinta de cada pieza (las minusculas son mas bajas). */
const TINTA_ARRIBA = [0, 0.192, 0.172, 0.192, 0.172, 0, 0.192, 0.172, 0, 0.033, 0.172];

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
  /** Donde empieza la tinta, desde arriba de la caja de la pieza. */
  tintaArriba: number;
  /** Si en este cuadro esta apoyada en el piso o sobre otra pieza. */
  apoyado: boolean;
  /** Ladeo con el que se queda en el piso. */
  ladeo: number;
  soltarEn: number;
  agarrado: boolean;
};

/** Caja de tinta actual de una pieza, relativa a la caja contenedora. */
function caja2(b: Cuerpo) {
  const izq = b.izq + b.x;
  const arriba = b.arriba + b.y + b.tintaArriba;
  return { izq, der: izq + b.ancho, arriba, abajo: b.arriba + b.y + b.tinta };
}

/**
 * Choques entre piezas: cajas alineadas a los ejes (los ladeos son chicos).
 * Se separan por el eje de menor encime, repartiendo segun quien se puede
 * mover (la que esta agarrada no cede), y se intercambia la velocidad en ese
 * eje con poco rebote. Asi cada letra ocupa su espacio y se pueden apilar.
 */
function chocar(cuerpos: Cuerpo[], t: number, piso: number, anchoCaja: number, dt: number) {
  const limite = (b: Cuerpo) => piso - (b.arriba + b.tinta) - 2;
  for (let vuelta = 0; vuelta < 8; vuelta++) {
    for (let i = 0; i < cuerpos.length; i++) {
      const a = cuerpos[i];
      for (let j = i + 1; j < cuerpos.length; j++) {
        const b = cuerpos[j];
        const ca = caja2(a);
        const cb = caja2(b);
        const ox = Math.min(ca.der, cb.der) - Math.max(ca.izq, cb.izq) + 3;
        const oy = Math.min(ca.abajo, cb.abajo) - Math.max(ca.arriba, cb.arriba);
        if (ox <= 0 || oy <= 0) continue;
        // Quietas (aun sin soltar) o agarradas no ceden.
        const fijaA = a.agarrado || t < a.soltarEn;
        const fijaB = b.agarrado || t < b.soltarEn;
        if (fijaA && fijaB) continue;
        let ma = fijaA ? 0 : 1;
        let mb = fijaB ? 0 : 1;
        if (ox < oy) {
          // Contra la pared no puede ceder hacia ese lado.
          const aIzq = ca.izq + ca.der < cb.izq + cb.der;
          const enPared = (c: Cuerpo, haciaIzq: boolean) =>
            haciaIzq ? c.izq + c.x <= 0.5 : c.izq + c.x + c.ancho >= anchoCaja - 0.5;
          if (ma && mb && enPared(a, aIzq)) ma = 0;
          if (ma && mb && enPared(b, !aIzq)) mb = 0;
        } else {
          // La de abajo apoyada en el piso no se hunde: cede la de arriba.
          const aArriba = ca.arriba + ca.abajo < cb.arriba + cb.abajo;
          const abajoC = aArriba ? b : a;
          if (ma && mb && abajoC.y >= limite(abajoC) - 0.5) {
            if (abajoC === a) ma = 0; else mb = 0;
          }
        }
        const suma = ma + mb;
        if (ox < oy) {
          const signo = ca.izq + ca.der < cb.izq + cb.der ? -1 : 1;
          a.x += signo * ox * (ma / suma);
          b.x -= signo * ox * (mb / suma);
          const rel = a.vx - b.vx;
          if (rel * signo < 0) {
            const imp = rel * 0.6;
            a.vx -= imp * (ma / suma) * 2;
            b.vx += imp * (mb / suma) * 2;
          }
        } else {
          // a arriba de b si su centro esta mas alto.
          const signo = ca.arriba + ca.abajo < cb.arriba + cb.abajo ? -1 : 1;
          a.y += signo * oy * (ma / suma);
          b.y -= signo * oy * (mb / suma);
          const arribaC = signo < 0 ? a : b;
          const abajoC = signo < 0 ? b : a;
          const rel = arribaC.vy - abajoC.vy;
          if (rel > 0) {
            const mArr = arribaC === a ? ma : mb;
            const mAba = abajoC === a ? ma : mb;
            arribaC.vy -= rel * (mArr / suma) * 1.1;
            abajoC.vy += rel * (mAba / suma) * 1.1;
          }
          // La de arriba se apoya: friccion y se endereza.
          arribaC.apoyado = true;
          arribaC.vx += (abajoC.vx - arribaC.vx) * (1 - Math.exp(-FRICCION_PISO * dt));
        }
      }
    }
    // Piso y paredes en cada vuelta, para que los choques no los crucen.
    for (const b of cuerpos) {
      if (b.agarrado || t < b.soltarEn) continue;
      if (b.y > limite(b)) b.y = limite(b);
      b.x = Math.max(-b.izq, Math.min(anchoCaja - b.izq - b.ancho, b.x));
    }
  }
  // El piso manda sobre los choques: nadie lo cruza.
  for (const b of cuerpos) {
    if (b.agarrado || t < b.soltarEn) continue;
    if (b.y >= limite(b) - 0.5 && b.vy > 0) b.vy = 0;
    if (b.apoyado) {
      b.rot += (b.ladeo - b.rot) * (1 - Math.exp(-5 * dt));
      b.vrot *= Math.exp(-8 * dt);
    }
  }
}

/** Empuja con la velocidad del puntero las piezas que toca. */
function empujarCuerpos(cuerpos: Cuerpo[], px: number, py: number, vx: number, vy: number) {
  for (const b of cuerpos) {
    if (b.agarrado) continue;
    const izq = b.izq + b.x;
    const arriba = b.arriba + b.y + b.tintaArriba;
    const abajo = b.arriba + b.y + b.tinta;
    if (px < izq - 6 || px > izq + b.ancho + 6 || py < arriba - 6 || py > abajo + 6) continue;
    // Empuje proporcional, con tope para que no salgan disparadas.
    b.vx = Math.max(-1400, Math.min(1400, b.vx + vx * 0.55));
    b.vy = Math.max(-1600, Math.min(900, b.vy + Math.min(vy, 0) * 0.5 - Math.abs(vx) * 0.12));
    b.vrot += vx * 0.03 * (py < (arriba + abajo) / 2 ? 1 : -1);
  }
}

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
  const puntero = useRef<{ x: number; y: number; t: number } | null>(null);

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
        const tintaArriba = i === 0 ? 0 : r.height * TINTA_ARRIBA[i - 1];
        // Ladeo chico: cada letra conserva su espacio y no se encima.
        const ladeoMax = Math.min(7, (40 / Math.max(r.width, 1)) * 7);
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
          tintaArriba,
          apoyado: false,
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
        b.apoyado = false;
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
            b.apoyado = true;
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
      }
      chocar(cuerpos.current, t, piso, anchoCaja, dt);
      for (const b of cuerpos.current) {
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
    if (!a) {
      empujar(e);
      return;
    }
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
  /**
   * Hover: el puntero empuja las piezas que toca con su propia velocidad,
   * como pasar la mano sobre bloques sueltos.
   */
  const empujar = (e: React.PointerEvent<HTMLDivElement>) => {
    const c = caja.current;
    const h = puntero.current;
    puntero.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    if (!c || !h || !activo.current || e.pointerType !== "mouse") return;
    const dt = Math.max(4, e.timeStamp - h.t) / 1000;
    if (dt > 0.1) return;
    const vx = (e.clientX - h.x) / dt;
    const vy = (e.clientY - h.y) / dt;
    const base = c.getBoundingClientRect();
    const px = e.clientX - base.left;
    const py = e.clientY - base.top;
    empujarCuerpos(cuerpos.current, px, py, vx, vy);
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
      onPointerLeave={() => {
        puntero.current = null;
      }}
      className={cn(
        "relative touch-pan-y overflow-hidden px-[3%] pt-[3%] select-none",
        className,
      )}
    >
      {/* Proporciones del logotipo oficial: franjas 235px, hueco 44px y
          palabra 1769px de 2048px; las franjas miden 171px de alto. */}
      <div className="flex items-end gap-[2.15%]">
        <div
          ref={(el) => {
            piezas.current[0] = el;
          }}
          data-pieza={0}
          className="w-[11.5%] shrink-0 cursor-grab touch-none will-change-transform active:cursor-grabbing"
        >
          <Image
            src="/logos/human-marketing-franjas.webp"
            alt=""
            width={235}
            height={171}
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

"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Lightbulb } from "lucide-react";

import { cn } from "@/lib/utils";

// El estado vive en la clase `dark` del <html> (la pone el script del layout
// antes de pintar). Se lee con useSyncExternalStore para no duplicarlo.
function suscribir(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => obs.disconnect();
}
const leer = () => document.documentElement.classList.contains("dark");
// En el servidor se asume oscuro, igual que el html que se sirve.
const leerServidor = () => true;

/**
 * Cambia el tema al instante, como un foco: sin transiciones de color en toda
 * la pagina, que recalculaban cientos de elementos justo mientras el cordon
 * rebotaba y lo hacian trabarse. Se aplica en el siguiente cuadro para que el
 * cuadro del jalon salga limpio.
 */
function alternarTema() {
  requestAnimationFrame(() => {
    const html = document.documentElement;
    const siguiente = !html.classList.contains("dark");
    html.classList.toggle("dark", siguiente);
    try {
      localStorage.setItem("tema", siguiente ? "oscuro" : "claro");
    } catch {}
  });
}

/** Largo del cordon en reposo y cuanto hay que jalar para que haga clic. */
const LARGO = 46;
const JALON = 38;
const ESTIRA_MAX = 70;
/** Resorte del cordon. */
const RIGIDEZ = 210;
const AMORTIGUA = 6.5;
/** Ancho del lienzo del cordon; el ancla esta al centro. */
const LIENZO = 160;

/**
 * Interruptor de tema como cordon de lampara: cuelga bajo el foco del header.
 * Se jala hacia abajo (arrastrando) y al pasar el punto de clic prende o
 * apaga la luz: claro es foco prendido, oscuro es apagado. Al soltarlo rebota
 * y se mece con un resorte. Clic, Enter o Espacio hacen un jalon animado.
 */
export function InterruptorTema({ className }: { className?: string }) {
  const oscuro = useSyncExternalStore(suscribir, leer, leerServidor);
  const cordon = useRef<SVGPathElement>(null);
  const perilla = useRef<HTMLButtonElement>(null);
  const estado = useRef({ x: 0, y: LARGO, vx: 0, vy: 0, armado: true });
  const arrastre = useRef<{ ox: number; oy: number; sx: number; sy: number; px: number; py: number; t: number; movio: boolean } | null>(null);
  const despertar = useRef<() => void>(() => {});

  // Bucle de fisica: corre solo mientras el cordon se mueve.
  useEffect(() => {
    let raf = 0;
    let previo = 0;
    const pintar = () => {
      const s = estado.current;
      const mx = LIENZO / 2;
      // Curva: el punto de control se queda atras para que el cordon se doble.
      cordon.current?.setAttribute(
        "d",
        `M${mx} 0 Q${(mx + s.x * 0.35).toFixed(2)} ${(s.y * 0.55).toFixed(2)} ${(mx + s.x).toFixed(2)} ${s.y.toFixed(2)}`,
      );
      if (perilla.current) {
        const ang = (Math.atan2(s.x, s.y) * 180) / Math.PI;
        perilla.current.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotate(${(-ang).toFixed(2)}deg)`;
      }
    };
    const paso = (ahora: number) => {
      const dt = Math.min(1 / 30, previo ? (ahora - previo) / 1000 : 1 / 60);
      previo = ahora;
      const s = estado.current;
      if (!arrastre.current) {
        const ax = -RIGIDEZ * s.x - AMORTIGUA * s.vx;
        const ay = -RIGIDEZ * (s.y - LARGO) - AMORTIGUA * s.vy;
        s.vx += ax * dt;
        s.vy += ay * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        // No sube mas alla del foco.
        if (s.y < 10) { s.y = 10; s.vy = Math.abs(s.vy) * 0.4; }
      }
      pintar();
      const quieto =
        !arrastre.current &&
        Math.abs(s.x) < 0.05 && Math.abs(s.y - LARGO) < 0.05 &&
        Math.abs(s.vx) < 0.5 && Math.abs(s.vy) < 0.5;
      if (quieto) {
        s.x = 0; s.y = LARGO; s.vx = 0; s.vy = 0;
        pintar();
        raf = 0;
        previo = 0;
        return;
      }
      raf = requestAnimationFrame(paso);
    };
    despertar.current = () => {
      if (!raf) raf = requestAnimationFrame(paso);
    };
    pintar();
    return () => cancelAnimationFrame(raf);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = estado.current;
    arrastre.current = { ox: s.x, oy: s.y, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t: e.timeStamp, movio: false };
    s.vx = 0;
    s.vy = 0;
    despertar.current();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const a = arrastre.current;
    const s = estado.current;
    if (!a) {
      // Al pasar el puntero el cordon se mece un poco.
      if (e.pointerType === "mouse") {
        s.vx += e.movementX * 6;
        despertar.current();
      }
      return;
    }
    let dx = a.ox + (e.clientX - a.sx);
    let dy = a.oy + (e.clientY - a.sy);
    if (Math.hypot(e.clientX - a.sx, e.clientY - a.sy) > 4) a.movio = true;
    // Un cordon no se estira: con resistencia mas alla del largo maximo.
    const r = Math.hypot(dx, dy);
    const max = LARGO + ESTIRA_MAX;
    if (r > max) {
      const extra = r - max;
      const f = (max + extra * 0.15) / r;
      dx *= f;
      dy *= f;
    }
    const dt = Math.max(1, e.timeStamp - a.t) / 1000;
    s.vx = s.vx * 0.5 + ((dx - s.x) / dt) * 0.5;
    s.vy = s.vy * 0.5 + ((dy - s.y) / dt) * 0.5;
    s.x = dx;
    s.y = Math.max(10, dy);
    a.t = e.timeStamp;
    // Clic de lampara: al pasar el punto cambia, y se rearma al regresar.
    if (s.armado && s.y > LARGO + JALON) {
      s.armado = false;
      alternarTema();
    } else if (!s.armado && s.y < LARGO + JALON * 0.4) {
      s.armado = true;
    }
  };
  const soltar = (e: React.PointerEvent<HTMLButtonElement>) => {
    const a = arrastre.current;
    if (!a) return;
    arrastre.current = null;
    const s = estado.current;
    s.armado = true;
    s.vx = Math.max(-1500, Math.min(1500, s.vx));
    s.vy = Math.max(-1500, Math.min(1500, s.vy));
    // Un toque sin arrastrar es un jalon completo.
    if (!a.movio && e.type === "pointerup") jalar();
    despertar.current();
  };
  /** Jalon animado: baja, hace clic y regresa rebotando. */
  const jalar = () => {
    const s = estado.current;
    s.vy = 950;
    s.vx += (Math.random() - 0.5) * 120;
    alternarTema();
    despertar.current();
  };

  return (
    <div className={cn("relative flex h-9 w-9 shrink-0 items-center justify-center", className)}>
      {/* Foco: prendido en tema claro, apagado en oscuro. */}
      <span
        aria-hidden
        className={cn(
          "relative flex size-9 items-center justify-center rounded-none border transition-[border-color,background-color,color,box-shadow] duration-150",
          oscuro
            ? "border-tinta/20 text-tinta/50"
            : "border-[#f3b500] bg-[#fffa00] text-black shadow-[0_0_28px_6px_rgba(255,214,0,0.55)]",
        )}
      >
        <Lightbulb className="size-4" />
      </span>

      {/* Cordon: cuelga del borde inferior del foco. */}
      <svg
        aria-hidden
        width={LIENZO}
        height={LARGO + ESTIRA_MAX + 40}
        className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 overflow-visible"
      >
        <path
          ref={cordon}
          d={`M${LIENZO / 2} 0 L${LIENZO / 2} ${LARGO}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="text-tinta/60"
        />
      </svg>

      <button
        ref={perilla}
        type="button"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onClick={(e) => {
          // Teclado (Enter o Espacio): el puntero ya lo maneja onPointerUp.
          if (e.detail === 0) jalar();
        }}
        aria-label={oscuro ? "Prender la luz: cambiar a tema claro" : "Apagar la luz: cambiar a tema oscuro"}
        aria-pressed={!oscuro}
        title="Jala el cordón"
        className="absolute top-full left-1/2 -ml-3 flex h-6 w-6 origin-top cursor-grab touch-none items-start justify-center outline-none active:cursor-grabbing focus-visible:[&>span]:outline-2 focus-visible:[&>span]:outline-offset-2 focus-visible:[&>span]:outline-rojo"
        style={{ transform: `translate(0px, ${LARGO}px)` }}
      >
        {/* Perilla cuadrada con las franjas de la marca. */}
        <span aria-hidden className="franjas block h-5 w-2.5 border border-tinta/30" />
      </button>
    </div>
  );
}

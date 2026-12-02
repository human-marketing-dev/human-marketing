"use client";

import * as React from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import { HERO_ASPECT, heroSlides, type HeroSlide } from "@/lib/hero-slides";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 4500;
/** Cartas visibles a cada lado de la activa. */
const ALCANCE = 2;

/** Distancia circular mas corta de i a la activa: -n/2 … n/2. */
function distancia(i: number, activa: number, n: number) {
  let d = (i - activa) % n;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
}

/**
 * Hero en escenario: las piezas del portafolio como una baraja en abanico 3D
 * que se reparte sola, sobre un estallido de rayos con los colores de la
 * marca y el contador gigante. Sustituye al slider plano con las mismas
 * imagenes (lib/hero-slides.ts).
 */
export function HeroEscenario({ slides = heroSlides }: { slides?: HeroSlide[] }) {
  const reduceMotion = useReducedMotion();
  const n = slides.length;
  const [activa, setActiva] = React.useState(0);
  const [pausado, setPausado] = React.useState(false);
  const [encima, setEncima] = React.useState(false);
  const corriendo = !pausado && !encima && !reduceMotion;

  const ir = React.useCallback(
    (paso: number) => setActiva((a) => (a + paso + n) % n),
    [n],
  );

  React.useEffect(() => {
    if (!corriendo) return;
    const id = window.setTimeout(() => ir(1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [corriendo, activa, ir]);

  // Deslizar con el dedo o el mouse.
  const inicioX = React.useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    inicioX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (inicioX.current === null) return;
    const dx = e.clientX - inicioX.current;
    inicioX.current = null;
    if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Proyectos destacados"
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") ir(-1);
        if (e.key === "ArrowRight") ir(1);
      }}
      className="relative isolate flex min-h-[56svh] w-full flex-col overflow-hidden rounded-md bg-[#07060a] text-white md:min-h-[min(88svh,56rem)]"
    >
      {/* Estallido de rayos con las franjas de la marca, girando lento. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
        <div className="hero-rayos aspect-square w-[220vmax] opacity-70 md:w-[160vmax]" />
        <div className="absolute inset-0 bg-[radial-gradient(closest-side,transparent_0%,#07060a_92%)]" />
      </div>

      {/* Contador gigante de fondo, hueco. */}
      <div
        aria-hidden
        className="display pointer-events-none absolute -bottom-[0.1em] -left-[0.04em] -z-10 text-[48vw] text-transparent tabular-nums [-webkit-text-stroke:1.5px_rgba(255,255,255,0.22)] md:text-[26rem]"
      >
        {String(activa + 1).padStart(2, "0")}
      </div>

      <div className="relative z-10 flex items-start justify-between gap-4 p-5 text-xs tracking-[0.2em] text-white/70 uppercase md:p-8">
        <span>
          <span className="text-white">{String(activa + 1).padStart(2, "0")}</span>
          <span className="text-white/40"> / {String(n).padStart(2, "0")}</span>
        </span>
        <span aria-hidden className="franjas h-10 w-14 rounded-sm md:h-14 md:w-20" />
      </div>

      {/* Baraja en abanico. */}
      <div
        className="relative flex flex-1 touch-pan-y items-center justify-center [perspective:1800px] select-none"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (inicioX.current = null)}
      >
        <div className="relative w-[86%] md:w-[54%]" style={{ aspectRatio: HERO_ASPECT }}>
          {slides.map((slide, i) => {
            const d = distancia(i, activa, n);
            const visible = Math.abs(d) <= ALCANCE;
            const cargar = Math.abs(d) <= ALCANCE + 1;
            const abs = Math.abs(d);
            const transform = `translateX(${d * 46}%) translateZ(${-abs * 220}px) rotateY(${-d * 24}deg) rotateZ(${d * 3}deg) scale(${1 - abs * 0.08})`;
            return (
              // Clic en una carta lateral la trae al frente (atajo de mouse;
              // con teclado estan las flechas de abajo).
              <div
                key={slide.src}
                aria-hidden={d !== 0 ? true : undefined}
                onClick={() => d !== 0 && ir(d)}
                className={cn(
                  "absolute inset-0 overflow-hidden rounded-md bg-white/5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/15 transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  d === 0 ? "cursor-default" : "cursor-pointer",
                  !visible && "pointer-events-none",
                )}
                style={{
                  transform,
                  zIndex: 10 - abs,
                  opacity: visible ? 1 : 0,
                  filter: d === 0 ? "none" : `brightness(${1 - abs * 0.28})`,
                }}
              >
                {cargar ? (
                  <Image
                    src={slide.src}
                    alt={d === 0 ? slide.alt : ""}
                    fill
                    sizes="(min-width: 768px) 54vw, 86vw"
                    quality={80}
                    priority={i < 2}
                    fetchPriority={i === 0 ? "high" : undefined}
                    draggable={false}
                    className="object-cover"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Controles. */}
      <div className="relative z-10 flex items-center justify-end gap-2 p-5 pb-6 md:p-8">
        <button
          type="button"
          onClick={() => ir(-1)}
          aria-label="Imagen anterior"
          className="flex size-11 items-center justify-center rounded-sm bg-white/10 ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white hover:text-black"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => ir(1)}
          aria-label="Imagen siguiente"
          className="flex size-11 items-center justify-center rounded-sm bg-white/10 ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white hover:text-black"
        >
          <ChevronRight className="size-5" />
        </button>
        {/* WCAG 2.2.2: lo que se mueve solo necesita pausa visible. */}
        {!reduceMotion ? (
          <button
            type="button"
            onClick={() => setPausado((p) => !p)}
            aria-label={pausado ? "Reproducir presentación" : "Pausar presentación"}
            className="relative flex size-11 items-center justify-center overflow-hidden rounded-sm bg-white/10 ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white/20"
          >
            {pausado ? <Play className="size-4 fill-white" /> : <Pause className="size-4 fill-white" />}
            <span
              key={activa}
              aria-hidden
              className="hero-progress-fill franjas-h absolute inset-x-0 bottom-0 h-[3px] origin-left animate-[hero-progress_4.5s_linear_forwards]"
              style={{ animationPlayState: corriendo ? "running" : "paused" }}
            />
          </button>
        ) : null}
      </div>

      <p aria-live="polite" className="sr-only">
        {`Imagen ${activa + 1} de ${n}: ${slides[activa]?.alt ?? ""}`}
      </p>
    </div>
  );
}

export default HeroEscenario;

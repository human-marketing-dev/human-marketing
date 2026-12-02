"use client";

import * as React from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";

import { HoraLocal } from "@/components/layout/HoraLocal";
import { HERO_ASPECT, heroSlides, type HeroSlide } from "@/lib/hero-slides";
import { contacto } from "@/lib/site";

/** Cartas en la onda a la vez. */
const CARTAS = 10;
/** Vueltas por segundo del recorrido completo (todas las cartas). */
const VELOCIDAD = 0.012;

/**
 * Coloca una carta segun su posicion u (0…1) a lo largo de la onda: una
 * sonrisa que sube en los extremos y baja al centro, con profundidad. Las
 * cartas del centro miran al frente y las de los lados giran hacia afuera.
 */
function pose(u: number, ancho: number, alto: number) {
  const x = (u - 0.5) * 2; // -1 … 1
  const px = x * ancho * 0.78;
  const py = alto * (0.34 - 0.52 * Math.cos(x * Math.PI * 0.5)); // centro abajo
  const pendiente = Math.sin(x * Math.PI * 0.5); // -1 … 1
  const ry = -x * 68;
  const rz = pendiente * 24;
  const rx = 8 - Math.abs(x) * 6;
  const cerca = Math.cos(x * Math.PI * 0.5); // 1 al centro, 0 en los bordes
  const escala = 0.55 + cerca * 0.6;
  const pz = -260 + cerca * 360;
  const opacidad = Math.min(1, (1 - Math.abs(x)) * 5);
  return {
    transform: `translate3d(${px.toFixed(1)}px, ${(-py).toFixed(1)}px, ${pz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${escala.toFixed(3)})`,
    zIndex: Math.round(cerca * 100),
    opacity: opacidad,
  };
}

/**
 * Hero claro: los proyectos fluyen en una onda 3D bajo el logotipo, como
 * piezas flotando en un estudio. Esquinas con la hora de Monterrey y el
 * correo. Se puede pausar y arrastrar para acelerar o regresar.
 */
export function HeroOnda({ slides = heroSlides }: { slides?: HeroSlide[] }) {
  const reduceMotion = useReducedMotion();
  const [pausado, setPausado] = React.useState(false);
  const escenario = React.useRef<HTMLDivElement>(null);
  const cartas = React.useRef<(HTMLDivElement | null)[]>([]);
  const fase = React.useRef(0);
  const empuje = React.useRef(0);
  const arrastre = React.useRef<{ x: number } | null>(null);

  // Las primeras CARTAS imagenes; si hay menos, se repiten.
  const piezas = React.useMemo(
    () => Array.from({ length: CARTAS }, (_, i) => slides[i % slides.length]),
    [slides],
  );

  React.useEffect(() => {
    let raf = 0;
    let previo = performance.now();
    const pintar = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - previo) / 1000);
      previo = ahora;
      const base = reduceMotion || pausado || arrastre.current ? 0 : VELOCIDAD;
      fase.current = (fase.current + (base + empuje.current) * dt + 1) % 1;
      empuje.current *= 0.94;
      const caja = escenario.current?.getBoundingClientRect();
      if (caja) {
        cartas.current.forEach((el, i) => {
          if (!el) return;
          const u = (i / CARTAS + fase.current) % 1;
          const p = pose(u, caja.width, caja.height);
          el.style.transform = p.transform;
          el.style.zIndex = String(p.zIndex);
          el.style.opacity = String(p.opacity);
        });
      }
      raf = requestAnimationFrame(pintar);
    };
    raf = requestAnimationFrame(pintar);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion, pausado]);

  const onPointerDown = (e: React.PointerEvent) => {
    arrastre.current = { x: e.clientX };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!arrastre.current || !escenario.current) return;
    const dx = e.clientX - arrastre.current.x;
    arrastre.current.x = e.clientX;
    fase.current = (fase.current - dx / (escenario.current.clientWidth * 1.4) + 1) % 1;
    empuje.current = -dx / escenario.current.clientWidth;
  };
  const soltar = () => {
    arrastre.current = null;
  };

  return (
    <div className="hero-onda relative isolate flex min-h-[78svh] w-full flex-col overflow-hidden rounded-md text-[#0b0a10] ring-1 ring-black/5 md:min-h-[min(90svh,58rem)]">
      {/* Logotipo al centro, arriba de la onda. */}
      <div className="relative z-[150] flex flex-col items-center px-6 pt-[12vh] md:pt-[13vh]">
        <span className="flex h-[7.5vw] max-h-24 items-center gap-[0.35em] md:h-[6vw]">
          <Image
            src="/logos/Logo_human_marketing_B.webp"
            alt=""
            aria-hidden
            width={581}
            height={423}
            priority
            className="h-full w-auto"
          />
          <Image
            src="/logos/Logo_human_marketing_C.webp"
            alt="Human Marketing"
            width={4392}
            height={594}
            priority
            className="h-full w-auto"
          />
        </span>
      </div>

      {/* La onda de proyectos. */}
      <div
        ref={escenario}
        aria-hidden
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={soltar}
        onPointerLeave={soltar}
        onPointerCancel={soltar}
        className="relative flex-1 cursor-grab touch-pan-y select-none [perspective:1400px] active:cursor-grabbing"
      >
        <div className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]">
          {piezas.map((slide, i) => (
            <div
              key={i}
              ref={(el) => {
                cartas.current[i] = el;
              }}
              className="absolute top-0 left-0 w-[46vw] -translate-x-1/2 -translate-y-1/2 will-change-transform md:w-[22vw] xl:w-[20rem]"
              style={{ aspectRatio: HERO_ASPECT, opacity: 0 }}
            >
              <div className="hero-onda-carta relative h-full w-full overflow-hidden rounded-[4px]">
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 24vw, 46vw"
                  quality={75}
                  priority={i < 4}
                  draggable={false}
                  className="object-cover"
                />
                {/* Brillo de vidrio que cruza la carta. */}
                <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.35)_50%,transparent_65%)] mix-blend-soft-light" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Esquinas: hora y correo. */}
      <div className="relative z-[150] flex items-end justify-between gap-4 px-5 pt-4 pb-5 text-[0.7rem] tracking-[0.2em] text-black/55 uppercase md:px-10 md:pb-8 md:text-xs">
        <HoraLocal className="[&_time]:text-black" />
        <span className="flex items-center gap-4">
          <a href={`mailto:${contacto.correo}`} className="hidden text-black transition-colors hover:text-rojo sm:inline">
            {contacto.correo}
          </a>
          {!reduceMotion ? (
            <button
              type="button"
              onClick={() => setPausado((p) => !p)}
              aria-label={pausado ? "Reanudar animación" : "Pausar animación"}
              className="flex size-9 items-center justify-center rounded-sm bg-black/5 text-black ring-1 ring-black/15 transition-colors hover:bg-black hover:text-white"
            >
              {pausado ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
            </button>
          ) : null}
        </span>
      </div>
    </div>
  );
}

export default HeroOnda;

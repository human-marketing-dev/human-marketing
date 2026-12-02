"use client";

import * as React from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";

import { HERO_ASPECT, heroSlides, type HeroSlide } from "@/lib/hero-slides";
import { Marquee } from "@/components/ui/cinematic-logo-cloud-utils/marquee";
import { servicios } from "@/lib/servicios";
import { contacto } from "@/lib/site";

/** Cartas en la onda a la vez. */
const CARTAS = 9;
/** Vueltas por segundo del recorrido completo (todas las cartas). */
const VELOCIDAD = 0.011;
/** Duracion de la entrada, en segundos. */
const ENTRADA = 1.8;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Suavizado independiente de los fps: misma sensacion a 60 y a 120 Hz. */
const suave = (velocidad: number, dt: number) => 1 - Math.exp(-velocidad * dt);
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Coloca una carta segun su posicion u (0…1) a lo largo de la onda: una
 * sonrisa que sube en los extremos y baja al centro. Las cartas del centro
 * miran al frente y las de los lados giran hacia afuera.
 *
 * Cada carta lleva su propia perspectiva (no hay preserve-3d compartido):
 * asi dos cartas nunca se atraviesan en 3D, solo se apilan por zIndex. La
 * separacion al centro es mayor que el ancho de una carta, de modo que el
 * cambio de orden ocurre cuando ya casi no se tocan y no se nota el salto.
 */
function pose(
  u: number,
  ancho: number,
  alto: number,
  entrada: number,
  realce: number,
  giro: { x: number; y: number },
) {
  const x = (u - 0.5) * 2; // -1 … 1
  const cerca = Math.cos(x * Math.PI * 0.5); // 1 al centro, 0 en los bordes
  const pendiente = Math.sin(x * Math.PI * 0.5);
  // sin() abre el centro y junta los bordes, como un abanico.
  const abrir = ancho < 768 ? 1.35 : 0.62;
  const px = pendiente * ancho * abrir;
  const py = alto * (0.38 - 0.48 * cerca) - (1 - entrada) * alto * 0.9 + realce * 14;
  const ry = -x * 62 * (1 - realce * 0.6) + giro.y;
  const rz = pendiente * 18 * (1 - realce * 0.7) + (1 - entrada) * x * 24;
  const rx = 6 - Math.abs(x) * 4 + giro.x;
  const escala = (0.5 + cerca * 0.52) * (1 + realce * 0.06);
  // Aparece y se va por los extremos con un fundido largo.
  const borde = Math.min(1, (1 - Math.abs(x)) / 0.22);
  const opacidad = borde * borde * (3 - 2 * borde) * Math.min(1, entrada * 1.4);
  return {
    transform: `translate3d(${px.toFixed(2)}px, ${(-py).toFixed(2)}px, 0) perspective(1400px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${escala.toFixed(4)})`,
    zIndex: Math.round(cerca * 1000 + realce * 500),
    opacity: opacidad,
    brillo: 0.8 + cerca * 0.2 + realce * 0.05,
  };
}

/**
 * Hero a todo lo ancho y sin caja: los proyectos fluyen en una onda 3D bajo
 * el logotipo. Todo el movimiento corre en un solo requestAnimationFrame con
 * suavizado exponencial: velocidad, arrastre con inercia, inclinacion que
 * sigue al cursor, realce de la carta bajo el cursor y entrada escalonada.
 */
export function HeroOnda({ slides = heroSlides }: { slides?: HeroSlide[] }) {
  const reduceMotion = useReducedMotion();
  const [pausado, setPausado] = React.useState(false);
  const escenario = React.useRef<HTMLDivElement>(null);
  const cartas = React.useRef<(HTMLDivElement | null)[]>([]);
  const raiz = React.useRef<HTMLDivElement>(null);
  const logo = React.useRef<HTMLDivElement>(null);
  const onda = React.useRef<HTMLDivElement>(null);
  const foco = React.useRef<HTMLDivElement>(null);
  const medidas = React.useRef({ ancho: 0, alto: 0 });
  const estado = React.useRef({
    fase: 0,
    velocidad: 0,
    inercia: 0,
    encima: -1,
    sobreEscenario: false,
    puntero: { x: 0, y: 0 },
    giro: { x: 0, y: 0 },
    realces: Array.from({ length: CARTAS }, () => 0),
    arrastre: null as null | { x: number; t: number; v: number },
    inicio: 0,
    scroll: 0,
    luz: { x: 0, y: 0 },
  });
  const pausadoRef = React.useRef(pausado);
  React.useEffect(() => {
    pausadoRef.current = pausado;
  }, [pausado]);

  // Las primeras CARTAS imagenes; si hay menos, se repiten.
  const piezas = React.useMemo(
    () => Array.from({ length: CARTAS }, (_, i) => slides[i % slides.length]),
    [slides],
  );

  React.useEffect(() => {
    const el = escenario.current;
    if (!el) return;
    const medir = () => {
      medidas.current = { ancho: el.clientWidth, alto: el.clientHeight };
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    const e = estado.current;
    let raf = 0;
    let previo = performance.now();
    e.inicio = previo;
    const pintar = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - previo) / 1000);
      previo = ahora;
      const { ancho, alto } = medidas.current;

      // Velocidad: frena suave al pausar o al posar el cursor sobre una carta.
      const objetivo = reduceMotion || pausadoRef.current
        ? 0
        : e.encima >= 0
          ? VELOCIDAD * 0.18
          : VELOCIDAD;
      e.velocidad = lerp(e.velocidad, objetivo, suave(2.5, dt));
      if (!e.arrastre) {
        e.fase += (e.velocidad + e.inercia) * dt;
        e.inercia *= Math.exp(-2.2 * dt);
      }
      e.fase = ((e.fase % 1) + 1) % 1;

      // Inclinacion de toda la onda siguiendo al cursor.
      const objetivoGiro = e.sobreEscenario && !reduceMotion
        ? { x: -e.puntero.y * 6, y: e.puntero.x * 8 }
        : { x: 0, y: 0 };
      e.giro.x = lerp(e.giro.x, objetivoGiro.x, suave(3, dt));
      e.giro.y = lerp(e.giro.y, objetivoGiro.y, suave(3, dt));

      // Scroll: el logotipo sube y se desvanece, la onda crece hacia el lector.
      const r = raiz.current;
      if (r && !reduceMotion) {
        const alto0 = r.offsetHeight || 1;
        const avanceObjetivo = Math.min(1, Math.max(0, window.scrollY / alto0));
        e.scroll = lerp(e.scroll, avanceObjetivo, suave(10, dt));
        if (logo.current) {
          logo.current.style.transform = `translate3d(0, ${(-e.scroll * 120).toFixed(2)}px, 0) scale(${(1 - e.scroll * 0.12).toFixed(4)})`;
          logo.current.style.opacity = String(1 - e.scroll * 0.9);
        }
        if (onda.current) {
          onda.current.style.transform = `translate3d(0, ${(-e.scroll * 60).toFixed(2)}px, 0) scale(${(1 + e.scroll * 0.18).toFixed(4)})`;
        }
      }
      // Luz que sigue al cursor.
      e.luz.x = lerp(e.luz.x, e.puntero.x, suave(4, dt));
      e.luz.y = lerp(e.luz.y, e.puntero.y, suave(4, dt));
      if (foco.current) {
        foco.current.style.transform = `translate3d(${(e.luz.x * 50).toFixed(2)}vw, ${(e.luz.y * 30).toFixed(2)}vh, 0)`;
        foco.current.style.opacity = e.sobreEscenario ? "1" : "0";
      }

      const transcurrido = reduceMotion ? ENTRADA * 2 : (ahora - e.inicio) / 1000;
      if (ancho) {
        cartas.current.forEach((carta, i) => {
          if (!carta) return;
          const u = (i / CARTAS + e.fase) % 1;
          // Entrada escalonada desde el centro hacia los lados.
          const retraso = Math.abs(u - 0.5) * 0.9;
          const entrada = easeOutExpo(Math.max(0, Math.min(1, (transcurrido - 0.15 - retraso) / ENTRADA)));
          e.realces[i] = lerp(e.realces[i], e.encima === i ? 1 : 0, suave(7, dt));
          const p = pose(u, ancho, alto, entrada, e.realces[i], e.giro);
          carta.style.transform = p.transform;
          carta.style.zIndex = String(p.zIndex);
          carta.style.opacity = String(p.opacity);
          carta.style.filter = `brightness(${p.brillo.toFixed(3)})`;
        });
      }
      raf = requestAnimationFrame(pintar);
    };
    raf = requestAnimationFrame(pintar);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion]);

  const onPointerDown = (ev: React.PointerEvent) => {
    estado.current.arrastre = { x: ev.clientX, t: performance.now(), v: 0 };
    (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
  };
  const onPointerMove = (ev: React.PointerEvent) => {
    const e = estado.current;
    const el = escenario.current;
    if (!el) return;
    const caja = el.getBoundingClientRect();
    e.puntero = {
      x: ((ev.clientX - caja.left) / caja.width) * 2 - 1,
      y: ((ev.clientY - caja.top) / caja.height) * 2 - 1,
    };
    if (!e.arrastre) return;
    const ahora = performance.now();
    const dx = ev.clientX - e.arrastre.x;
    const dt = Math.max(1, ahora - e.arrastre.t) / 1000;
    const paso = -dx / (caja.width * 1.15);
    e.fase += paso;
    e.arrastre.v = lerp(e.arrastre.v, paso / dt, 0.4);
    e.arrastre.x = ev.clientX;
    e.arrastre.t = ahora;
  };
  const soltar = () => {
    const e = estado.current;
    if (e.arrastre) e.inercia = Math.max(-0.6, Math.min(0.6, e.arrastre.v));
    e.arrastre = null;
  };

  return (
    <div ref={raiz} className="relative isolate flex min-h-[calc(100svh-var(--header-height)-1.5rem)] w-full flex-col overflow-hidden text-tinta md:min-h-[min(calc(100svh-var(--header-height)-1.5rem),60rem)]">
      {/* Guias finas de la reticula y cruces en las esquinas del sitio. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 mx-auto max-w-site px-5 md:px-10">
        <div className="relative h-full border-x border-tinta/[0.07]">
          {["top-6 -left-[5px]", "top-6 -right-[5px]", "bottom-6 -left-[5px]", "bottom-6 -right-[5px]"].map((pos) => (
            <span key={pos} className={`absolute ${pos} size-[9px] text-tinta/40`}>
              <span className="absolute top-1/2 left-0 h-px w-full bg-current" />
              <span className="absolute top-0 left-1/2 h-full w-px bg-current" />
            </span>
          ))}
        </div>
      </div>
      {/* Luz de color que sigue al cursor. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
        <div
          ref={foco}
          className="size-[32rem] rounded-[50%] bg-[radial-gradient(closest-side,rgb(220_1_91/0.16),rgb(110_30_170/0.08)_55%,transparent)] opacity-0 transition-opacity duration-700"
        />
      </div>

      {/* Logotipo al centro, arriba de la onda. */}
      <div ref={logo} className="hero-onda-logo relative z-[150] flex flex-col items-center px-6 pt-[10vh] will-change-transform md:pt-[11vh]">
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
            className="h-full w-auto dark:invert"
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
        onPointerCancel={soltar}
        onPointerEnter={() => (estado.current.sobreEscenario = true)}
        onPointerLeave={() => {
          estado.current.sobreEscenario = false;
          estado.current.encima = -1;
          soltar();
        }}
        className="relative flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        {/* Sombra de piso bajo la onda. */}
        <div className="pointer-events-none absolute inset-x-[12%] bottom-[6%] h-[22%] rounded-[50%] bg-tinta/15 blur-3xl dark:bg-black/60" />
        {/* Halo de las franjas detras de la onda, girando muy lento. */}
        <div className="hero-onda-halo pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[46vw] max-w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-[50%] opacity-25 blur-[100px] dark:opacity-20" />
        <div ref={onda} className="absolute top-1/2 left-1/2 will-change-transform">
          {piezas.map((slide, i) => (
            <div
              key={i}
              ref={(el) => {
                cartas.current[i] = el;
              }}
              onPointerEnter={() => (estado.current.encima = i)}
              onPointerLeave={() => {
                if (estado.current.encima === i) estado.current.encima = -1;
              }}
              className="absolute top-0 left-0 w-[52vw] -translate-x-1/2 -translate-y-1/2 will-change-transform [backface-visibility:hidden] md:w-[22vw] xl:w-[20rem]"
              style={{ aspectRatio: HERO_ASPECT, opacity: 0 }}
            >
              <div className="hero-onda-carta relative h-full w-full overflow-hidden rounded-none">
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 22vw, 52vw"
                  quality={78}
                  priority={i < 4}
                  draggable={false}
                  className="object-cover"
                />
                {/* Brillo de vidrio que barre la carta de vez en cuando. */}
                <span
                  className="hero-onda-brillo pointer-events-none absolute inset-0"
                  style={{ animationDelay: `${(i * 0.83).toFixed(2)}s` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cinta con los servicios, corriendo bajo la onda. */}
      <div aria-hidden className="relative z-[150] overflow-hidden border-y border-tinta/10 py-3 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <Marquee speed={45} pauseOnHover={false}>
          {servicios.map((sv) => (
            <span key={sv.href} className="flex shrink-0 items-center gap-10 text-xs tracking-[0.25em] text-tinta/60 uppercase md:gap-14 md:text-sm">
              {sv.titulo}
              <span className="franjas inline-block h-2.5 w-4" />
            </span>
          ))}
        </Marquee>
      </div>

      {/* Esquinas: correo y pausa. */}
      <div className="relative z-[150] mx-auto flex w-full max-w-site items-end justify-between gap-4 px-5 pt-4 pb-6 text-[0.7rem] tracking-[0.2em] text-tinta/55 uppercase md:px-10 md:pb-10 md:text-xs">
        <span />
        <span className="flex items-center gap-4">
          <a href={`mailto:${contacto.correo}`} className="hidden text-tinta transition-colors hover:text-rojo sm:inline">
            {contacto.correo}
          </a>
          {!reduceMotion ? (
            <button
              type="button"
              onClick={() => setPausado((p) => !p)}
              aria-label={pausado ? "Reanudar animación" : "Pausar animación"}
              className="flex size-9 items-center justify-center rounded-none bg-tinta/5 text-tinta ring-1 ring-tinta/15 transition-colors hover:bg-tinta hover:text-papel"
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

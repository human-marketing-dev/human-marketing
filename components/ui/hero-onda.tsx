"use client";

import * as React from "react";
import Image, { getImageProps } from "next/image";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";

import { HERO_ASPECT, heroSlides, type HeroSlide } from "@/lib/hero-slides";
import { contacto } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Cartas en el anillo. */
const CARTAS = 14;
/** Grados por segundo del giro normal. */
const VELOCIDAD = 6;
/** Inclinacion del anillo: lo vemos un poco desde arriba, asi el frente
 *  queda abajo y los lados suben (la "sonrisa"). */
const INCLINACION = -8;
/** Tiras verticales por carta: con ellas la carta se curva con el anillo. */
const TIRAS = 8;
/** Duracion de la entrada, en segundos. */
const ENTRADA = 2.2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Suavizado independiente de los fps: misma sensacion a 60 y a 120 Hz. */
const suave = (velocidad: number, dt: number) => 1 - Math.exp(-velocidad * dt);
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Hero a todo lo ancho y sin caja: los proyectos giran en un anillo 3D real
 * bajo el logotipo. Cada carta es tangente al anillo y hay aire entre ellas,
 * asi que nunca se atraviesan ni saltan de orden: la profundidad la resuelve
 * el navegador pixel por pixel. Un solo requestAnimationFrame con suavizado
 * exponencial mueve todo: entrada, giro, frenado al hover, arrastre con
 * inercia y la inclinacion que sigue al cursor.
 */
export function HeroOnda({ slides = heroSlides }: { slides?: HeroSlide[] }) {
  const reduceMotion = useReducedMotion();
  const [pausado, setPausado] = React.useState(false);
  const raiz = React.useRef<HTMLDivElement>(null);
  const escenario = React.useRef<HTMLDivElement>(null);
  const anillo = React.useRef<HTMLDivElement>(null);
  const centro = React.useRef<HTMLDivElement>(null);
  const logo = React.useRef<HTMLDivElement>(null);
  const medida = React.useRef<HTMLDivElement>(null);
  const tiras = React.useRef<(HTMLDivElement | null)[]>([]);
  const estado = React.useRef({
    angulo: -70,
    velocidad: 0,
    inercia: 0,
    encima: -1,
    sobre: false,
    puntero: { x: 0, y: 0 },
    giro: { x: 0, y: 0 },
    realces: Array.from({ length: CARTAS }, () => 0),
    arrastre: null as null | { x: number; t: number; v: number },
    scroll: 0,
  });
  const pausadoRef = React.useRef(pausado);
  React.useEffect(() => {
    pausadoRef.current = pausado;
  }, [pausado]);

  const piezas = React.useMemo(
    () => Array.from({ length: CARTAS }, (_, i) => slides[i % slides.length]),
    [slides],
  );

  // URL optimizada de cada imagen (la misma que usaria <Image>).
  const fuentes = React.useMemo(
    () =>
      piezas.map(
        (slide) =>
          getImageProps({ src: slide.src, alt: "", width: 1200, height: Math.round(1200 / (slide.width / slide.height)), quality: 78 }).props.src,
      ),
    [piezas],
  );

  React.useEffect(() => {
    const e = estado.current;
    let raf = 0;
    const inicio = performance.now();
    let previo = inicio;
    const paso = 360 / CARTAS;

    const pintar = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - previo) / 1000);
      previo = ahora;
      const m = medida.current;
      if (!m || !anillo.current || !escenario.current) {
        raf = requestAnimationFrame(pintar);
        return;
      }

      // Geometria: el radio sale del ancho real de una carta mas el aire.
      const ancho = m.offsetWidth;
      const alto = m.offsetHeight;
      const radio = (CARTAS * ancho * 1.14) / (2 * Math.PI);
      // Cada carta cubre este arco; sus tiras lo reparten en partes iguales.
      const arco = (ancho / radio) * (180 / Math.PI);
      const dTira = arco / TIRAS;
      const anchoTira = 2 * radio * Math.tan((dTira * Math.PI) / 360) + 1;
      escenario.current.style.perspective = `${Math.max(1600, radio * 2.8).toFixed(0)}px`;

      // Altura del anillo: la carta del frente queda justo bajo el logotipo
      // (la inclinacion la baja radio*sen(inclinacion), se compensa aqui).
      const caida = radio * Math.sin((-INCLINACION * Math.PI) / 180);
      const arribaAnillo = Math.max(alto * 0.5 + 8, alto * 0.5 + 28 - caida + alto * 0.35);
      if (centro.current) centro.current.style.top = `${arribaAnillo.toFixed(1)}px`;
      // Alto del escenario: hasta el reflejo de la carta del frente y un poco
      // de aire; asi el hero no deja huecos y el sello queda abajo, libre.
      escenario.current.style.height = `${(arribaAnillo + caida + alto * 0.9 + 40).toFixed(0)}px`;
      escenario.current.style.perspectiveOrigin = `50% ${(arribaAnillo - alto * 0.9).toFixed(1)}px`;

      // Entrada: el anillo llega girando rapido y frena.
      const t = reduceMotion ? 1 : Math.min(1, (ahora - inicio) / 1000 / ENTRADA);
      const entrada = easeOutExpo(t);

      // Velocidad: frena suave al pausar o con el cursor sobre una carta.
      const objetivo = reduceMotion || pausadoRef.current ? 0 : e.encima >= 0 ? VELOCIDAD * 0.15 : VELOCIDAD;
      e.velocidad = lerp(e.velocidad, objetivo, suave(1.6, dt));
      if (!e.arrastre) {
        e.angulo -= (e.velocidad + e.inercia) * dt;
        e.inercia *= Math.exp(-1.4 * dt);
      }
      const anguloVisible = e.angulo - (1 - entrada) * 140;

      // Inclinacion que sigue al cursor, muy sutil.
      const objetivoGiro = e.sobre && !reduceMotion ? { x: -e.puntero.y * 4, y: e.puntero.x * 5 } : { x: 0, y: 0 };
      e.giro.x = lerp(e.giro.x, objetivoGiro.x, suave(3, dt));
      e.giro.y = lerp(e.giro.y, objetivoGiro.y, suave(3, dt));

      // Scroll: el logotipo sube y se desvanece; el anillo se acerca.
      const r = raiz.current;
      if (r && !reduceMotion) {
        const avance = Math.min(1, Math.max(0, window.scrollY / (r.offsetHeight || 1)));
        e.scroll = lerp(e.scroll, avance, suave(10, dt));
        if (logo.current) {
          logo.current.style.transform = `translate3d(0, ${(-e.scroll * 110).toFixed(2)}px, 0)`;
          logo.current.style.opacity = String(1 - e.scroll * 0.9);
        }
      }

      const escala = (0.86 + entrada * 0.14) * (1 + e.scroll * 0.12);
      anillo.current.style.transform =
        `translateZ(${(-radio).toFixed(1)}px) rotateX(${(INCLINACION + e.giro.x).toFixed(3)}deg) ` +
        `rotateY(${(anguloVisible + e.giro.y).toFixed(3)}deg) scale(${escala.toFixed(4)})`;

      for (let i = 0; i < CARTAS; i++) {
        e.realces[i] = lerp(e.realces[i], e.encima === i ? 1 : 0, suave(5, dt));
        const realce = e.realces[i];
        for (let j = 0; j < TIRAS; j++) {
          const tira = tiras.current[i * TIRAS + j];
          if (!tira) continue;
          // Cada tira es tangente al anillo en su propio angulo: juntas
          // forman una carta curva que sigue la misma curva que todas.
          const ang = i * paso + (j + 0.5 - TIRAS / 2) * dTira;
          let a = (ang + anguloVisible) % 360;
          if (a > 180) a -= 360;
          if (a < -180) a += 360;
          const frente = Math.cos((a * Math.PI) / 180); // 1 al frente, 0 de lado
          // Tamano solo cuando cambia: escribirlo cada cuadro obliga a
          // recalcular layout de todas las tiras.
          const w = `${anchoTira.toFixed(2)}px`;
          if (tira.style.width !== w) tira.style.width = w;
          const h = `${alto.toFixed(2)}px`;
          if (tira.style.height !== h) tira.style.height = h;
          tira.style.transform = `translate(-50%, -50%) rotateY(${ang.toFixed(3)}deg) translateZ(${(radio + realce * 34).toFixed(2)}px) scaleY(${(1 + realce * 0.05).toFixed(4)})`;
          // Los lados se desvanecen antes de quedar de canto.
          // Solo opacidad y transform cambian por cuadro: las dos las resuelve
          // la GPU sin volver a pintar (un filter por cuadro si repinta).
          tira.style.opacity = (smooth(0.06, 0.55, frente) * Math.min(1, entrada * 1.6)).toFixed(3);
        }
      }

      raf = requestAnimationFrame(pintar);
    };
    raf = requestAnimationFrame(pintar);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion]);

  const onPointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    estado.current.arrastre = { x: ev.clientX, t: ev.timeStamp, v: 0 };
    ev.currentTarget.setPointerCapture(ev.pointerId);
  };
  const onPointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const e = estado.current;
    const caja = ev.currentTarget.getBoundingClientRect();
    e.puntero = {
      x: ((ev.clientX - caja.left) / caja.width) * 2 - 1,
      y: ((ev.clientY - caja.top) / caja.height) * 2 - 1,
    };
    if (!e.arrastre) return;
    const dx = ev.clientX - e.arrastre.x;
    const dt = Math.max(1, ev.timeStamp - e.arrastre.t) / 1000;
    const grados = (dx / caja.width) * 70;
    e.angulo += grados;
    e.arrastre.v = lerp(e.arrastre.v, -grados / dt, 0.4);
    e.arrastre.x = ev.clientX;
    e.arrastre.t = ev.timeStamp;
  };
  const soltar = () => {
    const e = estado.current;
    if (e.arrastre) e.inercia = Math.max(-260, Math.min(260, e.arrastre.v));
    e.arrastre = null;
  };

  return (
    <div
      ref={raiz}
      className="relative isolate flex w-full flex-col overflow-hidden text-tinta"
    >
      {/* Logotipo al centro, arriba del anillo. */}
      <div
        ref={logo}
        className="hero-onda-logo relative z-10 flex flex-col items-center px-6 pt-[6vh] will-change-transform md:pt-[7vh]"
      >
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

      {/* El anillo de proyectos. */}
      <div
        ref={escenario}
        aria-hidden
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onPointerEnter={() => (estado.current.sobre = true)}
        onPointerLeave={() => {
          estado.current.sobre = false;
          estado.current.encima = -1;
          soltar();
        }}
        className="relative h-[52vw] cursor-grab md:h-[36vw] xl:h-[32rem] touch-pan-y select-none active:cursor-grabbing"
      >
        {/* Mide el tamano de una carta segun el viewport. */}
        <div
          ref={medida}
          aria-hidden
          className="pointer-events-none invisible absolute w-[62vw] md:w-[25vw] xl:w-[22rem]"
          style={{ aspectRatio: HERO_ASPECT }}
        />
        {/* Luz de cilindro fija: los lados se oscurecen hacia el fondo. */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(90deg,var(--papel)_0%,transparent_22%,transparent_78%,var(--papel)_100%)] opacity-70" />
        {/* Sombra de piso bajo el anillo. */}
        <div className="pointer-events-none absolute inset-x-[18%] bottom-[4%] h-[18%] rounded-[50%] bg-tinta/12 blur-3xl dark:bg-black/60" />
        <div ref={centro} className="absolute top-[34%] left-1/2 [transform-style:preserve-3d]">
          <div ref={anillo} className="[transform-style:preserve-3d] will-change-transform">
            {piezas.map((slide, i) =>
              Array.from({ length: TIRAS }, (_, j) => (
                <div
                  key={`${i}-${j}`}
                  ref={(el) => {
                    tiras.current[i * TIRAS + j] = el;
                  }}
                  onPointerEnter={() => (estado.current.encima = i)}
                  onPointerLeave={() => {
                    if (estado.current.encima === i) estado.current.encima = -1;
                  }}
                  className={cn(
                    "hero-onda-tira absolute top-0 left-0 bg-no-repeat [backface-visibility:hidden]",
                    j === 0 && "hero-onda-tira-izq",
                    j === TIRAS - 1 && "hero-onda-tira-der",
                  )}
                  style={{
                    opacity: 0,
                    backgroundImage: `url(${fuentes[i]})`,
                    backgroundSize: `${TIRAS * 100}% 100%`,
                    backgroundPosition: `${(j / (TIRAS - 1)) * 100}% 0`,
                  }}
                />
              )),
            )}
          </div>
        </div>
      </div>

      {/* Pie: correo y pausa. */}
      <div className="relative z-10 mx-auto flex w-full max-w-site items-end justify-end gap-4 px-6 pt-4 pb-6 text-[0.7rem] tracking-[0.2em] text-tinta/55 uppercase md:px-10 md:pb-10 md:text-xs lg:px-16">
        <a href={`mailto:${contacto.correo}`} className="hidden text-tinta transition-colors hover:text-rojo sm:inline">
          {contacto.correo}
        </a>
        {!reduceMotion ? (
          <button
            type="button"
            onClick={() => setPausado((p) => !p)}
            aria-label={pausado ? "Reanudar animación" : "Pausar animación"}
            className="flex size-9 items-center justify-center bg-tinta/5 text-tinta ring-1 ring-tinta/15 transition-colors hover:bg-tinta hover:text-papel"
          >
            {pausado ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default HeroOnda;

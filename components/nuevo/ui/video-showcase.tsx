"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/nuevo/ui/dialog";
import { cn } from "@/lib/utils";
import { vimeoEmbedUrl, type FeaturedVideo } from "@/lib/videos";

export interface VideoShowcaseProps {
  videos: FeaturedVideo[];
  title: string;
  ctaLabel: string;
  ctaHref: string;
  /** Ya no se pinta; se conserva por compatibilidad. */
  numero?: string;
}

/**
 * Lugar de cada carta segun su distancia al centro (0, 1, 2, 3): cuanto se
 * corre (en anchos de carta), su escala, su giro y que tanto se oscurece.
 */
const LUGARES = [
  { x: 0, escala: 1, giro: 0, sombra: 0 },
  { x: 0.78, escala: 0.8, giro: 16, sombra: 0.35 },
  { x: 1.38, escala: 0.66, giro: 24, sombra: 0.55 },
  { x: 1.86, escala: 0.56, giro: 30, sombra: 0.75 },
];
const VISIBLES = LUGARES.length - 1;

/** Reproductor en silencio para la carta del centro (sin controles). */
function urlVista({ id, hash }: FeaturedVideo) {
  return `https://player.vimeo.com/video/${id}?h=${hash}&autoplay=1&muted=1&loop=1&controls=0&title=0&byline=0&portrait=0&playsinline=1&dnt=1`;
}

/** Ordenes al reproductor de Vimeo por postMessage (su API publica). */
function ordenar(iframe: HTMLIFrameElement | null, method: string, value?: unknown) {
  iframe?.contentWindow?.postMessage(JSON.stringify({ method, value }), "https://player.vimeo.com");
}

/**
 * Carrusel de videos en abanico 3D: el del centro se reproduce (en silencio,
 * con boton para el sonido) y los demas se abren a los lados, mas chicos,
 * girados y en penumbra. Flechas, puntos, arrastre y teclado. Clic en una
 * carta lateral la trae al centro; clic en la del centro abre el video
 * completo con controles.
 */
export function VideoShowcase({ videos, title, ctaLabel, ctaHref }: VideoShowcaseProps) {
  const reduceMotion = useReducedMotion();
  const total = videos.length;
  // Con pocos videos se repite la lista para llenar los dos lados.
  const copias = total < 2 * VISIBLES + 1 ? Math.ceil((2 * VISIBLES + 1) / total) : 1;
  const ranuras = total * copias;
  const [actual, setActual] = React.useState(0);
  const [sonido, setSonido] = React.useState(false);
  const [active, setActive] = React.useState<FeaturedVideo | null>(null);
  const [cargado, setCargado] = React.useState<number | null>(null);
  const escenario = React.useRef<HTMLDivElement>(null);
  const reproductor = React.useRef<HTMLIFrameElement>(null);
  const arrastre = React.useRef<{ x: number; id: number } | null>(null);
  const enVista = useInView(escenario, { margin: "-10% 0px" });

  const ir = (paso: number) => setActual((i) => (((i + paso) % ranuras) + ranuras) % ranuras);
  const video = videos[actual % total];

  const alternarSonido = () => {
    const siguiente = !sonido;
    setSonido(siguiente);
    ordenar(reproductor.current, "setVolume", siguiente ? 1 : 0);
    ordenar(reproductor.current, "setMuted", !siguiente);
    ordenar(reproductor.current, "play");
  };

  return (
    <>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="display text-[10.5vw] md:text-[6.4vw] lg:text-[5.75rem]">{title}</h2>
        <Link
          href={ctaHref}
          className="group/cta inline-flex h-14 shrink-0 items-center gap-3 self-start border border-tinta/25 px-8 text-sm tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel md:mb-3 md:self-auto"
        >
          {ctaLabel}
          <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" />
        </Link>
      </div>

      <div
        role="region"
        aria-roledescription="carrusel"
        aria-label={title}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") ir(-1);
          if (e.key === "ArrowRight") ir(1);
        }}
        className="relative mt-12 lg:mt-16"
      >
        <div
          ref={escenario}
          onPointerDown={(e) => {
            arrastre.current = { x: e.clientX, id: e.pointerId };
          }}
          onPointerUp={(e) => {
            const a = arrastre.current;
            arrastre.current = null;
            if (!a || a.id !== e.pointerId) return;
            const dx = e.clientX - a.x;
            if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => (arrastre.current = null)}
          className="relative touch-pan-y select-none [perspective:1600px]"
        >
          {/* Da el alto al escenario: mismo tamano que la carta del centro. */}
          <div aria-hidden className="invisible mx-auto aspect-[9/16] w-[64vw] sm:w-[42vw] md:w-[30vw] lg:w-[min(24vw,calc(min(76vh,44rem)*9/16))]" />

          {Array.from({ length: ranuras }, (_, r) => {
            const v = videos[r % total];
            // Distancia circular mas corta al centro.
            let d = r - actual;
            if (d > ranuras / 2) d -= ranuras;
            if (d < -ranuras / 2) d += ranuras;
            const lejos = Math.abs(d);
            const lugar = LUGARES[Math.min(lejos, VISIBLES)];
            const lado = Math.sign(d);
            const esCentro = d === 0;
            const oculto = lejos > VISIBLES;
            return (
              <div
                key={r}
                className="pointer-events-none absolute inset-0 flex justify-center [transform-style:preserve-3d]"
                style={{ zIndex: 10 - lejos }}
              >
                <motion.div
                  initial={false}
                  animate={{
                    x: `${lado * lugar.x * 100}%`,
                    scale: lugar.escala,
                    rotateY: -lado * lugar.giro,
                    opacity: oculto ? 0 : lejos === VISIBLES ? 0.55 : 1,
                  }}
                  transition={
                    reduceMotion || oculto
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 140, damping: 22, mass: 0.9 }
                  }
                  className={cn(
                    "relative aspect-[9/16] w-[64vw] overflow-hidden bg-black shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] sm:w-[42vw] md:w-[30vw] lg:w-[min(24vw,calc(min(76vh,44rem)*9/16))]",
                    oculto ? "pointer-events-none" : "pointer-events-auto",
                  )}
                >
                  <button
                    type="button"
                    tabIndex={esCentro || lejos === 1 ? 0 : -1}
                    aria-hidden={oculto}
                    onClick={() => (esCentro ? setActive(v) : ir(d))}
                    aria-label={esCentro ? `Ver completo: ${v.title}` : `Ir al video: ${v.title}`}
                    className="absolute inset-0 block cursor-pointer"
                  >
                    <Image
                      src={v.poster}
                      alt=""
                      fill
                      draggable={false}
                      sizes="(min-width: 1024px) 24vw, 64vw"
                      className="object-cover"
                    />
                    {esCentro && enVista && !active ? (
                      <iframe
                        ref={reproductor}
                        key={v.id}
                        src={urlVista(v)}
                        title=""
                        aria-hidden
                        tabIndex={-1}
                        allow="autoplay; fullscreen; picture-in-picture"
                        onLoad={() => {
                          setCargado(r);
                          if (sonido) {
                            ordenar(reproductor.current, "setMuted", false);
                            ordenar(reproductor.current, "setVolume", 1);
                          }
                        }}
                        className={cn(
                          "pointer-events-none absolute inset-0 h-full w-full border-0 transition-opacity duration-700",
                          cargado === r ? "opacity-100" : "opacity-0",
                        )}
                      />
                    ) : null}
                    {/* Penumbra de las cartas laterales. */}
                    <motion.span
                      aria-hidden
                      initial={false}
                      animate={{ opacity: lugar.sombra }}
                      transition={{ duration: 0.6 }}
                      className="absolute inset-0 bg-black"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/75 to-transparent transition-opacity duration-500",
                        esCentro ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </button>

                  {esCentro ? (
                    <>
                      <span aria-hidden className="franjas-h pointer-events-none absolute inset-x-0 top-0 h-1" />
                      <p className="pointer-events-none absolute bottom-5 left-5 right-20 text-base leading-snug text-white md:bottom-6 md:left-6 md:text-lg">
                        {v.title}
                      </p>
                      <button
                        type="button"
                        onClick={alternarSonido}
                        aria-pressed={sonido}
                        aria-label={sonido ? "Silenciar video" : "Activar sonido"}
                        className="absolute right-4 bottom-4 flex size-11 items-center justify-center bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black md:right-5 md:bottom-5"
                      >
                        {sonido ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
                      </button>
                    </>
                  ) : null}
                </motion.div>
              </div>
            );
          })}

          {/* Flechas. */}
          <button
            type="button"
            onClick={() => ir(-1)}
            aria-label="Video anterior"
            className="absolute top-1/2 left-0 z-20 flex size-12 -translate-y-1/2 items-center justify-center border border-tinta/25 bg-papel/70 text-tinta backdrop-blur-md transition-colors hover:bg-tinta hover:text-papel md:size-14"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => ir(1)}
            aria-label="Video siguiente"
            className="absolute top-1/2 right-0 z-20 flex size-12 -translate-y-1/2 items-center justify-center border border-tinta/25 bg-papel/70 text-tinta backdrop-blur-md transition-colors hover:bg-tinta hover:text-papel md:size-14"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        {/* Puntos: uno por video. */}
        <div className="mt-8 flex justify-center gap-2">
          {videos.map((v, i) => {
            const esta = actual % total === i;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  // Al punto mas cercano entre las copias.
                  let mejor = actual;
                  let dist = Infinity;
                  for (let r = i; r < ranuras; r += total) {
                    let d = r - actual;
                    if (d > ranuras / 2) d -= ranuras;
                    if (d < -ranuras / 2) d += ranuras;
                    if (Math.abs(d) < dist) {
                      dist = Math.abs(d);
                      mejor = r;
                    }
                  }
                  setActual(mejor);
                }}
                aria-label={`Ir al video ${i + 1}: ${v.title}`}
                aria-current={esta ? "true" : undefined}
                className="group flex h-6 items-center"
              >
                <span
                  className={cn(
                    "block h-1.5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    esta ? "w-8 bg-tinta" : "w-1.5 bg-tinta/30 group-hover:bg-tinta/60",
                  )}
                />
              </button>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {video.title}
        </p>
      </div>

      {/* El iframe solo existe mientras el modal esta abierto: al cerrar se
          desmonta y el audio se detiene de verdad. */}
      <Dialog
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="w-[min(92vw,calc(85vh*9/16))] max-w-none border-0 bg-transparent p-0 ring-0 sm:max-w-none"
        >
          <DialogTitle className="sr-only">{active?.title ?? ""}</DialogTitle>
          <div className="relative aspect-[9/16] w-full overflow-hidden rounded-none bg-black">
            {active ? (
              <iframe
                key={active.id}
                src={vimeoEmbedUrl(active)}
                title={active.title}
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                className="absolute inset-0 h-full w-full border-0"
              />
            ) : null}
          </div>
          <DialogClose className="absolute -top-10 right-0 text-sm text-white/80 transition-colors hover:text-white">
            Cerrar
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default VideoShowcase;

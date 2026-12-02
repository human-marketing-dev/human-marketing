"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";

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

/** Separa "Titulo · Cliente" para pintar el cliente aparte. */
function partes(titulo: string) {
  const [principal, cliente] = titulo.split(" · ");
  return { principal, cliente };
}

/** Segundos que se queda cada video antes de pasar al siguiente. */
const TURNO = 7;

/**
 * Un video grande y la lista de titulos al lado. Pasar el puntero (o el foco)
 * por un titulo cambia el video grande con un fundido; sin interaccion los
 * videos rotan solos y una linea marca el tiempo. El activo se reproduce en
 * silencio como vista previa; clic abre el video completo en un modal.
 */
export function VideoShowcase({ videos, title, ctaLabel, ctaHref }: VideoShowcaseProps) {
  const reduceMotion = useReducedMotion();
  const [actual, setActual] = React.useState(0);
  const [pausa, setPausa] = React.useState(false);
  const [active, setActive] = React.useState<FeaturedVideo | null>(null);
  const [cargado, setCargado] = React.useState<string | null>(null);
  const marco = React.useRef<HTMLDivElement>(null);
  const enVista = useInView(marco, { margin: "-15% 0px" });
  const video = videos[actual];

  // Rotacion automatica mientras nadie esta encima.
  React.useEffect(() => {
    if (pausa || !enVista || reduceMotion || active) return;
    const id = window.setTimeout(() => setActual((i) => (i + 1) % videos.length), TURNO * 1000);
    return () => window.clearTimeout(id);
  }, [actual, pausa, enVista, reduceMotion, active, videos.length]);

  return (
    <>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-16">
        {/* Video grande. */}
        <motion.div
          ref={marco}
          initial={reduceMotion ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="order-2 lg:order-1"
        >
          <button
            type="button"
            onClick={() => setActive(video)}
            aria-label={"Reproducir video: " + video.title}
            className="group relative mx-auto block aspect-[9/16] w-full max-w-[26rem] overflow-hidden bg-black lg:h-[min(80vh,46rem)] lg:w-auto lg:max-w-none"
          >
            <AnimatePresence initial={false}>
              <motion.span
                key={video.id}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={video.poster}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 36vw, 90vw"
                  className="object-cover"
                />
                {/* Vista previa en silencio del video activo. */}
                {enVista && !reduceMotion && !active ? (
                  <iframe
                    src={`https://player.vimeo.com/video/${video.id}?h=${video.hash}&background=1&muted=1&loop=1&autopause=0&dnt=1`}
                    title=""
                    aria-hidden
                    tabIndex={-1}
                    allow="autoplay; fullscreen"
                    onLoad={() => setCargado(video.id)}
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-1/2 h-full w-[calc(100%*1.01)] -translate-x-1/2 -translate-y-1/2 border-0 transition-opacity duration-700",
                      cargado === video.id ? "opacity-100" : "opacity-0",
                    )}
                  />
                ) : null}
              </motion.span>
            </AnimatePresence>

            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span aria-hidden className="franjas-h absolute inset-x-0 top-0 h-1.5" />

            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 p-5 text-left text-white md:p-6">
              <span className="text-xs tracking-[0.2em] uppercase opacity-80">Ver completo</span>
              <span className="flex size-14 shrink-0 items-center justify-center bg-white text-black transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
                <Play className="size-5 fill-black" />
              </span>
            </span>
          </button>
        </motion.div>

        {/* Titulo y lista. */}
        <div className="order-1 flex flex-col lg:order-2">
          <h2 className="display text-[13vw] md:text-[8vw] lg:text-[6.5rem]">{title}</h2>

          <ul
            onPointerEnter={() => setPausa(true)}
            onPointerLeave={() => setPausa(false)}
            className="mt-10 border-b border-tinta/15 lg:mt-auto lg:pt-12"
          >
            {videos.map((v, i) => {
              const esActual = i === actual;
              const { principal, cliente } = partes(v.title);
              return (
                <li key={v.id} className="relative border-t border-tinta/15">
                  <button
                    type="button"
                    onPointerEnter={() => setActual(i)}
                    onFocus={() => setActual(i)}
                    onClick={() => {
                      setActual(i);
                      setActive(v);
                    }}
                    aria-label={"Reproducir video: " + v.title}
                    className="group flex w-full items-center gap-5 py-6 text-left md:py-7"
                  >
                    {/* Franjas: crecen en el activo. */}
                    <span
                      aria-hidden
                      className={cn(
                        "franjas h-12 w-1.5 shrink-0 origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:h-14",
                        esActual ? "scale-y-100" : "scale-y-0",
                      )}
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        esActual ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-40",
                      )}
                    >
                      <span className="display block text-2xl md:text-4xl">{principal}</span>
                      {cliente ? (
                        <span className="mt-2 block text-xs tracking-[0.2em] text-tinta/60 uppercase md:text-sm">
                          {cliente}
                        </span>
                      ) : null}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className={cn(
                        "size-6 shrink-0 transition-all duration-500 md:size-8",
                        esActual ? "rotate-0 opacity-100" : "-rotate-45 opacity-0",
                      )}
                    />
                  </button>
                  {/* Linea de tiempo de la rotacion automatica. */}
                  {esActual && !reduceMotion ? (
                    <span
                      key={v.id}
                      aria-hidden
                      className="absolute -bottom-px left-0 h-px w-full origin-left bg-tinta"
                      style={{
                        animation: `hero-progress ${TURNO}s linear both`,
                        animationPlayState: pausa || !enVista ? "paused" : "running",
                      }}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>

          <Link
            href={ctaHref}
            className="group/cta mt-10 inline-flex h-14 shrink-0 items-center gap-3 self-start border border-tinta/25 px-8 text-sm tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel"
          >
            {ctaLabel}
            <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" />
          </Link>
        </div>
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

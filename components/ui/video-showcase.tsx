"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Play } from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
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
 * Videos en acordeon horizontal: tiras verticales con el titulo de lado; la
 * que tiene el cursor (o el foco) se abre y muestra el poster completo. En
 * movil es un riel con scroll horizontal. Clic abre el video en un modal.
 */
export function VideoShowcase({ videos, title, ctaLabel, ctaHref }: VideoShowcaseProps) {
  const reduceMotion = useReducedMotion();
  const [abierto, setAbierto] = React.useState(0);
  const [active, setActive] = React.useState<FeaturedVideo | null>(null);

  return (
    <>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="display text-[13vw] md:text-[8vw] lg:text-[7.5rem]">{title}</h2>
        <Link
          href={ctaHref}
          className="group/cta inline-flex h-14 shrink-0 items-center gap-3 self-start border border-tinta/25 px-8 text-sm tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel md:mb-3 md:self-auto"
        >
          {ctaLabel}
          <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" />
        </Link>
      </div>

      <motion.ul
        initial={reduceMotion ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:h-[min(72vh,40rem)] md:overflow-visible md:pb-0 lg:mt-14"
      >
        {videos.map((video, i) => {
          const esAbierto = i === abierto;
          return (
            <li
              key={video.id}
              onPointerEnter={() => setAbierto(i)}
              className={cn(
                "relative w-[72vw] shrink-0 snap-center md:w-auto md:min-w-0",
                "md:transition-[flex-grow] md:duration-700 md:ease-[cubic-bezier(0.16,1,0.3,1)]",
                esAbierto ? "md:grow-[4]" : "md:grow",
              )}
              style={{ flexBasis: 0 }}
            >
              <button
                type="button"
                onFocus={() => setAbierto(i)}
                onClick={() => setActive(video)}
                aria-label={"Reproducir video: " + video.title}
                className="group relative block aspect-[9/16] w-full overflow-hidden bg-tinta/10 md:aspect-auto md:h-full"
              >
                <Image
                  src={video.poster}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 40vw, 72vw"
                  loading="lazy"
                  className={cn(
                    "object-cover transition-[transform,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    esAbierto ? "scale-100" : "md:scale-110 md:grayscale-[0.6]",
                  )}
                />
                <span
                  className={cn(
                    "absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent transition-opacity duration-500",
                    !esAbierto && "md:bg-black/40",
                  )}
                />

                {/* Titulo de lado en las tiras cerradas. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute bottom-6 left-1/2 hidden origin-center -translate-x-1/2 text-sm tracking-[0.2em] whitespace-nowrap text-white uppercase transition-opacity duration-300 md:block [writing-mode:vertical-rl] rotate-180",
                    esAbierto ? "opacity-0" : "opacity-80",
                  )}
                >
                  {video.title}
                </span>

                {/* Barra de color arriba: aparece al abrirse. */}
                <span
                  aria-hidden
                  className={cn(
                    "franjas-h absolute inset-x-0 top-0 h-1.5 origin-left transition-transform duration-700",
                    esAbierto ? "scale-x-100" : "scale-x-0",
                  )}
                />

                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-left transition-all duration-500 md:p-7",
                    esAbierto ? "opacity-100" : "md:translate-y-4 md:opacity-0",
                  )}
                >
                  <span className="display max-w-[22ch] text-2xl text-white md:text-4xl">
                    {video.title}
                  </span>
                  <span className="flex size-14 shrink-0 items-center justify-center bg-white text-black transition-transform duration-300 group-hover:scale-110 md:size-16">
                    <Play className="size-5 fill-black" />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </motion.ul>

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

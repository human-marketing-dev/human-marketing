"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Etiqueta } from "@/components/marca/Etiqueta";
import {
  PORTAFOLIO_ASPECT,
  portafolioHome,
  rutaProyecto,
  type Proyecto,
} from "@/lib/portafolio";

// Fila 1: tres cards de 2 columnas. Fila 2: dos de 3.
// De chico a grande, al reves del bento de Servicios.
const SPANS = [
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-3",
  "lg:col-span-3",
];

function Card({ proyecto, indice }: { proyecto: Proyecto; indice: number }) {
  const uid = useId();
  const servicioId = `${uid}-servicio`;
  const nombreId = `${uid}-nombre`;

  return (
    <article className="group relative">
      <div
        className="relative overflow-hidden rounded-[1.5rem] md:rounded-[2rem]"
        style={{ aspectRatio: PORTAFOLIO_ASPECT }}
      >
        <Image
          src={proyecto.portada.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          loading="lazy"
          className="object-cover transition duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
        {/* Circulo con flecha que entra al hover, en el color del caso. */}
        <span
          aria-hidden
          className="absolute right-4 bottom-4 flex size-14 scale-0 items-center justify-center rounded-full text-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 md:size-20"
          style={{ backgroundColor: proyecto.color }}
        >
          <ArrowUpRight className="size-6 md:size-8" />
        </span>
      </div>

      {/* El texto va debajo de la imagen, no encima: son capturas de trabajo
          real y taparlas con un degradado desperdicia lo que se quiere enseñar. */}
      <div className="mt-5 flex items-start gap-4">
        <span aria-hidden className="pt-1 text-sm tracking-[0.2em] text-tinta/50">
          ({String(indice + 1).padStart(2, "0")})
        </span>
        <div>
        <p
          id={servicioId}
          className="text-xs tracking-[0.2em] text-tinta/55 uppercase"
        >
          {proyecto.servicio}
        </p>
        <h3 className="display mt-2 flex items-center gap-2 text-3xl md:text-4xl">
          {/* Enlace estirado, mismo patron que Servicios: toda la card clicable
              sin anidarla en un <a>. El nombre accesible sale del eyebrow mas
              el nombre visible, asi contiene el texto visible (WCAG 2.5.3). */}
          <Link
            href={rutaProyecto(proyecto)}
            aria-labelledby={`${servicioId} ${nombreId}`}
            className="after:absolute after:inset-0"
          >
            <span id={nombreId}>{proyecto.nombre}</span>
          </Link>
        </h3>
        </div>
      </div>
    </article>
  );
}

export function Portafolio({ numero }: { numero?: string } = {}) {
  const reduceMotion = useReducedMotion();
  const uid = useId();

  const item = reduceMotion
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 60 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] as const },
        },
      };

  return (
    <section
      id="portafolio"
      aria-labelledby={`${uid}-titulo`}
      className="mx-auto w-full max-w-site py-20 lg:py-32"
    >
      <Container>
        {/* TODO(copy): eyebrow, titulo y texto del CTA pendientes. */}
        <Etiqueta numero={numero}>Portafolio</Etiqueta>
        <div className="mt-6 flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <h2
            id={`${uid}-titulo`}
            className="display text-[15vw] lg:text-[10.5rem] xl:text-[12rem]"
          >
            Proyectos
            <sup className="ml-2 align-top text-[0.2em] tracking-normal text-tinta/50">
              ({String(portafolioHome.length).padStart(2, "0")})
            </sup>
          </h2>
          <Link
            href="/portafolio"
            className="group/cta inline-flex h-14 shrink-0 items-center gap-3 self-start rounded-full border border-tinta/25 px-8 text-sm tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel xl:mb-6 xl:self-auto"
          >
            Explorar Portafolio
            <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" />
          </Link>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.1 } },
            hidden: {},
          }}
          className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-16 lg:grid-cols-6"
        >
          {portafolioHome.map((proyecto, i) => (
            <motion.div
              key={proyecto.slug}
              variants={item}
              className={SPANS[i]}
            >
              <Card proyecto={proyecto} indice={i} />
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}

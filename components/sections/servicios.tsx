"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Etiqueta } from "@/components/marca/Etiqueta";
import { servicios, type Servicio } from "@/lib/servicios";
import { cn } from "@/lib/utils";

/** Texto oscuro sobre los acentos claros (mostaza) para no perder contraste. */
function esClaro(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

/**
 * Fila de servicio: numero, titulo gigante, descripcion y flecha. Al hover el
 * color del servicio sube desde abajo y llena la fila; la mano entra girando.
 */
function Fila({ servicio, indice }: { servicio: Servicio; indice: number }) {
  const uid = useId();
  const tituloId = `${uid}-titulo`;
  const ctaId = `${uid}-cta`;
  const claro = esClaro(servicio.color);

  return (
    <article
      className={cn(
        "group relative isolate overflow-hidden border-t border-tinta/15 transition-colors duration-500",
        claro
          ? "[@media(hover:hover)]:hover:text-black"
          : "[@media(hover:hover)]:hover:text-white",
      )}
    >
      {/* Relleno de color: scaleY desde el piso. */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-y-100"
        style={{ backgroundColor: servicio.color }}
      />

      <div className="relative grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-4 py-8 md:gap-x-8 lg:grid-cols-[6rem_minmax(0,1.3fr)_minmax(0,1fr)_auto] lg:items-center lg:py-10">
        {/* Columna del numero: al hover el numero se va y en su lugar entra
            la mano girando. Vive en su propia columna, asi nunca tapa el
            titulo ni la descripcion. */}
        <span aria-hidden className="relative pt-1 lg:flex lg:h-full lg:items-center lg:pt-0">
          <span className="block text-sm tracking-[0.2em] opacity-60 transition-all duration-500 lg:text-base [@media(hover:hover)]:lg:group-hover:-translate-y-3 [@media(hover:hover)]:lg:group-hover:opacity-0">
            ({String(indice + 1).padStart(2, "0")})
          </span>
          <Image
            src={
              claro
                ? "/icon/human-marketing-hand-icon-black.webp"
                : servicio.icono.src
            }
            alt=""
            width={servicio.icono.width}
            height={servicio.icono.height}
            sizes="96px"
            className="pointer-events-none absolute top-1/2 left-0 hidden h-16 w-auto -translate-y-1/2 scale-50 -rotate-45 opacity-0 transition-all duration-500 lg:block [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:rotate-0 [@media(hover:hover)]:group-hover:opacity-100"
          />
        </span>

        <h3
          id={tituloId}
          className="display col-span-1 text-3xl md:text-5xl lg:text-[3.4rem]"
        >
          {servicio.titulo}
        </h3>

        <span className="row-start-1 col-start-3 flex size-12 shrink-0 items-center justify-center rounded-sm border border-current/30 transition-all duration-500 lg:col-start-4 lg:size-16 [@media(hover:hover)]:group-hover:-rotate-45 [@media(hover:hover)]:group-hover:border-current">
          <ArrowRight aria-hidden className="size-5 lg:size-6" />
        </span>

        <div className="col-span-3 col-start-1 sm:col-span-2 sm:col-start-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
          <p className="leading-relaxed opacity-70 transition-opacity group-hover:opacity-90 lg:text-[0.95rem]">
            {servicio.descripcion}
          </p>
          {/* Enlace estirado: `after:inset-0` hace clicable toda la fila sin
              anidarla dentro de un <a>. El nombre accesible sale del CTA
              visible mas el titulo (WCAG 2.5.3). */}
          <Link
            href={servicio.href}
            aria-labelledby={`${ctaId} ${tituloId}`}
            className="mt-4 inline-flex items-center gap-2 text-sm tracking-[0.15em] uppercase after:absolute after:inset-0"
          >
            <span id={ctaId}>Explorar servicio</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function Servicios({ numero }: { numero?: string } = {}) {
  const reduceMotion = useReducedMotion();
  const uid = useId();

  const item = reduceMotion
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 40 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] as const },
        },
      };

  return (
    <section
      id="servicios"
      aria-labelledby={`${uid}-titulo`}
      className="mx-auto w-full max-w-site py-20 lg:py-32"
    >
      <Container>
        <Etiqueta numero={numero}>Nuestros Servicios</Etiqueta>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <h2
            id={`${uid}-titulo`}
            className="display text-[13vw] lg:col-span-8 lg:text-[7.5rem]"
          >
            Soluciones integrales de{" "}
            <span className="text-human">marketing digital</span>
          </h2>
          <div className="lg:col-span-4">
            <p className="text-lg leading-relaxed text-tinta/65">
              En Human Marketing diseñamos estrategias enfocadas en generar
              oportunidades comerciales reales: atraer prospectos, calificarlos
              mejor y convertirlos en ventas. Nuestros servicios trabajan como
              un sistema completo que impulsa el rendimiento de tus campañas, tu
              sitio web y tu equipo comercial.
            </p>
            {/* TODO(cta): el enlace original apuntaba a `#`. Confirmar destino. */}
            <Link
              href="/servicios"
              className="group/cta mt-8 inline-flex h-14 items-center gap-3 rounded-sm border border-tinta/25 px-8 text-sm tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel"
            >
              Explorar Servicios
              <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" />
            </Link>
          </div>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
            hidden: {},
          }}
          className="mt-16 border-b border-tinta/15 lg:mt-24"
        >
          {servicios.map((servicio, i) => (
            <motion.div key={servicio.href} variants={item}>
              <Fila servicio={servicio} indice={i} />
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}

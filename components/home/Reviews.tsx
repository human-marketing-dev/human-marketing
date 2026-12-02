import { ArrowUpRight, Star } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Etiqueta } from "@/components/marca/Etiqueta";
import { SliderResenas } from "@/components/home/SliderResenas";
import { GoogleGIcon } from "@/components/ui/social-icons";
import { resenas, type Resena } from "@/lib/resenas";
import { contacto } from "@/lib/site";

// Acentos de la paleta Human para los avatares, en el orden de las cards.
const ACENTOS = ["#1e28c8", "#6e1eaa", "#dc015b", "#fa505b"];

const formatoFecha = new Intl.DateTimeFormat("es-MX", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function iniciales(nombre: string) {
  const partes = nombre.split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "")).toUpperCase();
}

function Estrellas({ valor }: { valor: number }) {
  return (
    <div
      role="img"
      aria-label={`${valor} de 5 estrellas`}
      className="flex gap-0.5"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={
            i < valor
              ? "size-4 fill-mostaza text-mostaza"
              : "size-4 text-tinta/20"
          }
        />
      ))}
    </div>
  );
}

function Card({ resena, acento }: { resena: Resena; acento: string }) {
  const fecha = new Date(`${resena.fecha}-01T00:00:00Z`);
  return (
    <figure className="group flex h-full flex-col rounded-[1.5rem] border border-tinta/10 bg-tinta/[0.03] p-6 transition-colors hover:border-tinta/30 md:rounded-[2rem] lg:p-8">
      <div className="flex items-center justify-between gap-4">
        <Estrellas valor={resena.estrellas} />
        <GoogleGIcon className="size-5 shrink-0" />
      </div>
      <span aria-hidden className="text-human display mt-6 block h-12 text-8xl leading-none">
        “
      </span>
      <blockquote className="mt-2 text-lg leading-snug">
        <p>“{resena.texto}”</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-6">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-sm text-white"
          style={{ backgroundColor: acento }}
        >
          {iniciales(resena.autor)}
        </span>
        <span className="flex flex-col">
          <span>{resena.autor}</span>
          <span className="text-sm text-tinta/55">
            Reseña en Google ·{" "}
            <time dateTime={resena.fecha}>{formatoFecha.format(fecha)}</time>
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Home / Reseñas
 * Testimonios copiados del perfil de Google Business (ver lib/resenas.ts).
 */
export function Reviews({ numero }: { numero?: string } = {}) {
  return (
    <section
      id="resenas"
      aria-labelledby="resenas-titulo"
      className="mx-auto w-full max-w-site py-20 lg:py-32"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Etiqueta numero={numero}>Reseñas</Etiqueta>
            <h2 id="resenas-titulo" className="display mt-6 text-[12vw] lg:text-[6.5rem]">
              Lo que dicen nuestros clientes
            </h2>
          </div>
          <a
            href={contacto.google}
            target="_blank"
            rel="noopener noreferrer"
            className="group/cta inline-flex h-14 shrink-0 items-center gap-3 self-start rounded-full border border-tinta/25 px-6 text-sm tracking-[0.1em] uppercase transition-colors hover:border-tinta lg:self-auto"
          >
            <GoogleGIcon className="size-5" />
            Ver todas en Google
            <ArrowUpRight className="size-4 transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
          </a>
        </div>

        <div className="mt-12">
          <SliderResenas>
            {resenas.map((resena, i) => (
              <Card
                key={resena.autor}
                resena={resena}
                acento={ACENTOS[i % ACENTOS.length]}
              />
            ))}
          </SliderResenas>
        </div>
      </Container>
    </section>
  );
}

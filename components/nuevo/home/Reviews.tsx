import { ArrowUpRight, Star } from "lucide-react";

import { Container } from "@/components/nuevo/layout/Container";
import { Etiqueta } from "@/components/nuevo/marca/Etiqueta";
import { Marquee } from "@/components/nuevo/ui/cinematic-logo-cloud-utils/marquee";
import { GoogleGIcon } from "@/components/nuevo/ui/social-icons";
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

/** Tarjeta compacta: el texto se corta a 4 lineas (completo para lectores). */
function Card({ resena, acento }: { resena: Resena; acento: string }) {
  const fecha = new Date(`${resena.fecha}-01T00:00:00Z`);
  return (
    <figure className="flex h-full w-[19rem] shrink-0 flex-col border border-tinta/10 bg-tinta/[0.03] p-5 transition-colors hover:border-tinta/35 md:w-[23rem] md:p-6">
      <div className="flex items-center justify-between gap-4">
        <Estrellas valor={resena.estrellas} />
        <GoogleGIcon className="size-4 shrink-0" />
      </div>
      <blockquote className="mt-4 line-clamp-4 text-[0.95rem] leading-snug md:text-base">
        <p>“{resena.texto}”</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-5">
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center text-xs text-white"
          style={{ backgroundColor: acento }}
        >
          {iniciales(resena.autor)}
        </span>
        <span className="flex min-w-0 flex-col text-sm">
          <span className="truncate">{resena.autor}</span>
          <span className="text-xs text-tinta/55">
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
 * Compacto: titulo a la izquierda y dos filas de tarjetas que corren en
 * sentidos opuestos (se pausan con el cursor).
 */
export function Reviews() {
  const mitad = Math.ceil(resenas.length / 2);
  const filas = [resenas.slice(0, mitad), resenas.slice(mitad)];
  return (
    <section
      id="resenas"
      aria-labelledby="resenas-titulo"
      className="mx-auto w-full max-w-site py-16 lg:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <Etiqueta>Reseñas</Etiqueta>
            <h2 id="resenas-titulo" className="display mt-5 text-[11vw] sm:text-6xl lg:text-[4.2rem]">
              Lo que dicen nuestros clientes
            </h2>
            <a
              href={contacto.google}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta mt-8 inline-flex h-12 items-center gap-3 border border-tinta/25 px-5 text-xs tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel"
            >
              <GoogleGIcon className="size-4" />
              Ver todas en Google
              <ArrowUpRight className="size-4 transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
            </a>
          </div>

          <div
            role="region"
            aria-label="Reseñas de clientes"
            className="flex flex-col gap-3 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] lg:col-span-8"
          >
            {filas.map((fila, f) => (
              <Marquee key={f} speed={60 + f * 12} reverse={f === 1} className="[&>div]:gap-x-3 [&>div]:pr-3 md:[&>div]:gap-x-3 md:[&>div]:pr-3">
                {fila.map((resena, i) => (
                  <Card
                    key={resena.autor}
                    resena={resena}
                    acento={ACENTOS[(i + f * 2) % ACENTOS.length]}
                  />
                ))}
              </Marquee>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

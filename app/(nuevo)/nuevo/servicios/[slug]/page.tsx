import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { Container } from "@/components/nuevo/layout/Container";
import { BandaMarca } from "@/components/nuevo/marca/BandaMarca";
import { Etiqueta } from "@/components/nuevo/marca/Etiqueta";
import { Revelar as RevelarTitulo } from "@/components/nuevo/marca/Revelar";
import { OtrosProyectos } from "@/components/nuevo/portafolio/OtrosProyectos";
import { Revelar } from "@/components/nuevo/portafolio/Revelar";
import { Clientes } from "@/components/nuevo/sections/clientes";
import { LeadForm } from "@/components/nuevo/sections/lead-form";
import { PreguntasFrecuentes } from "@/components/nuevo/servicios/PreguntasFrecuentes";
import { ctasPorServicio } from "@/lib/ctas";
import { portafolio, type Proyecto } from "@/lib/portafolio";
import { servicios, type Servicio } from "@/lib/servicios";
import { getServicioDetalle, type ServicioDetalle } from "@/lib/servicios-detalle";
import { contacto } from "@/lib/site";

/**
 * Pagina de servicio con el diseno nuevo. Misma estructura y mismo copy que
 * app/(sitio)/servicios/[slug]; solo cambia el lenguaje visual. Es una
 * propuesta: no se indexa y la pagina actual sigue siendo la canonica.
 */

const slugDe = (s: Pick<Servicio, "href">) => s.href.split("/").pop()!;
/** Dentro de la propuesta los enlaces a servicios se quedan en /nuevo. */
const rutaNueva = (s: Pick<Servicio, "href">) => `/nuevo${s.href}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return servicios.map((s) => ({ slug: slugDe(s) }));
}

function getServicio(slug: string) {
  return servicios.find((s) => slugDe(s) === slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/nuevo/servicios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const servicio = getServicio(slug);
  if (!servicio) return {};
  const d = getServicioDetalle(slug);
  return {
    title: d?.seo.titulo ?? servicio.titulo,
    description: d?.seo.descripcion ?? servicio.descripcion.slice(0, 155),
    alternates: { canonical: servicio.href },
    robots: { index: false, follow: false },
  };
}

/** Casos del portafolio para el carrusel: destacados primero, luego por categoria. */
function proyectosDe(d: ServicioDetalle): Proyecto[] {
  const destacados = (d.proyectos.destacados ?? [])
    .map((slug) => portafolio.find((p) => p.slug === slug))
    .filter((p): p is Proyecto => Boolean(p));
  const resto = portafolio.filter(
    (p) =>
      !destacados.includes(p) &&
      p.categorias.some((c) => d.proyectos.categorias.includes(c)),
  );
  return [...destacados, ...resto];
}

/** Texto oscuro sobre los acentos claros (mostaza) para no perder contraste. */
function esClaro(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 150;
}

/** Color del texto al llenarse la fila (clases completas para Tailwind). */
const hoverTexto = (hex: string) =>
  esClaro(hex) ? "[@media(hover:hover)]:hover:text-black" : "[@media(hover:hover)]:hover:text-white";

function Migas({ servicio }: { servicio: Servicio }) {
  return (
    <nav aria-label="Ruta de navegación">
      <ol className="flex flex-wrap items-center gap-2 text-xs tracking-[0.2em] text-tinta/55 uppercase">
        <li>
          <Link href="/nuevo" className="transition-colors hover:text-tinta">
            Inicio
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li>
          <Link href="/servicios" className="transition-colors hover:text-tinta">
            Servicios
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page" className="text-tinta">
          {servicio.titulo}
        </li>
      </ol>
    </nav>
  );
}

/** Titulo de seccion grande, con el eyebrow arriba. */
function Encabezado({
  eyebrow,
  id,
  children,
  className = "",
}: {
  eyebrow: string;
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Etiqueta>{eyebrow}</Etiqueta>
      <h2 id={id} className="display mt-6 text-[8.5vw] md:text-[5vw] lg:text-[4rem]">
        <RevelarTitulo>{children}</RevelarTitulo>
      </h2>
    </div>
  );
}

const botonLleno =
  "group/cta inline-flex h-14 items-center justify-center gap-3 bg-tinta px-8 text-sm tracking-[0.15em] text-papel uppercase transition-colors hover:bg-[#fffa00] hover:text-black";
const botonLinea =
  "group/cta inline-flex h-14 items-center justify-center gap-3 border border-tinta/25 px-8 text-sm tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel";

/** Servicio que aun no tiene copy en lib/servicios-detalle.ts. */
function Provisional({ servicio }: { servicio: Servicio }) {
  return (
    <>
      <Container className="py-16 lg:py-24">
        <Migas servicio={servicio} />
        <h1 className="display mt-10 max-w-5xl text-[9vw] lg:text-[5.5rem]">
          <RevelarTitulo>{servicio.titulo}</RevelarTitulo>
        </h1>
        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-tinta/65">
          {servicio.descripcion}
        </p>
      </Container>
      <LeadForm />
    </>
  );
}

export default async function ServicioNuevoPage({ params }: PageProps<"/nuevo/servicios/[slug]">) {
  const { slug } = await params;
  const servicio = getServicio(slug);
  if (!servicio) notFound();
  const d = getServicioDetalle(slug);
  if (!d) return <Provisional servicio={servicio} />;

  const cta = d.ctaServicio ? ctasPorServicio[d.ctaServicio] : undefined;
  const otros = servicios.filter((s) => s.href !== servicio.href);
  const proyectos = proyectosDe(d);
  const textoSobreColor = esClaro(servicio.color) ? "text-black" : "text-white";

  return (
    <article>
      {/* 1. Hero */}
      <header className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24">
        <Container>
          <Migas servicio={servicio} />

          <div className="mt-12 flex items-center gap-4">
            <Etiqueta as="p">{d.hero.eyebrow}</Etiqueta>
          </div>
          <h1 className="display mt-6 text-[9vw] md:text-[6.4vw] lg:text-[5.75rem]">
            <RevelarTitulo>{d.hero.h1 ?? servicio.titulo}</RevelarTitulo>
          </h1>

          <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-16">
            <Revelar className="lg:col-span-7">
              <p className="text-xl leading-relaxed text-tinta/75 lg:text-2xl">{d.hero.intro}</p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Link href="#contacto" className={botonLleno}>
                  Cotizar un servicio
                  <ArrowUpRight className="size-4 transition-transform group-hover/cta:rotate-45" />
                </Link>
                <Link href="#que-incluye" className={botonLinea}>
                  Conocer más
                  <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-1" />
                </Link>
              </div>
            </Revelar>

            <Revelar delay={0.15} className="lg:col-span-5">
              <ul className="border-t border-tinta/15">
                {d.hero.puntos.map((p) => (
                  <li key={p} className="flex items-start gap-4 border-b border-tinta/15 py-5 text-lg">
                    <span
                      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center ${textoSobreColor}`}
                      style={{ backgroundColor: servicio.color }}
                    >
                      <Check aria-hidden className="size-4" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </Revelar>
          </div>
        </Container>

        {/* Mano de Human girando suave en la esquina: el sello del servicio. */}
        <Image
          src="/icon/human-marketing-hand-icon-white.webp"
          alt=""
          aria-hidden
          width={719}
          height={594}
          className="pointer-events-none absolute top-24 -right-16 hidden w-72 animate-giro opacity-[0.06] [animation-duration:40s] lg:block dark:opacity-[0.08]"
        />
      </header>

      {/* 2. Beneficios: filas a todo lo ancho; al hover se llenan del color del servicio. */}
      <section aria-labelledby="beneficios-titulo" className="py-16 lg:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <Encabezado eyebrow={d.beneficios.eyebrow} id="beneficios-titulo" className="lg:col-span-8">
              {d.beneficios.titulo}
            </Encabezado>
            <Revelar className="lg:col-span-4">
              <p className="text-lg leading-relaxed text-tinta/65">{d.beneficios.texto}</p>
            </Revelar>
          </div>

          <ul className="mt-14 border-b border-tinta/15 lg:mt-20">
            {d.beneficios.items.map((b, i) => (
              <li key={b.titulo}>
                <Revelar delay={i * 0.06}>
                  <div
                    className={`group relative isolate grid gap-4 overflow-hidden border-t border-tinta/15 py-8 transition-colors duration-500 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-10 ${hoverTexto(servicio.color)}`}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-y-100"
                      style={{ backgroundColor: servicio.color }}
                    />
                    <h3 className="display text-2xl md:text-3xl lg:col-span-6 lg:px-4 lg:text-4xl">
                      {b.titulo}
                    </h3>
                    <p className="leading-relaxed opacity-70 lg:col-span-6 lg:pr-4 lg:text-lg">{b.texto}</p>
                  </div>
                </Revelar>
              </li>
            ))}
          </ul>

          <Revelar>
            <p className="mt-14 max-w-4xl text-xl leading-snug lg:text-3xl">{d.beneficios.cierre}</p>
          </Revelar>
        </Container>
      </section>

      {/* 3. Que incluye: bloque invertido, celdas cuadradas en reticula. */}
      <section
        id="que-incluye"
        aria-labelledby="que-incluye-titulo"
        className="scroll-mt-24 bg-tinta py-16 text-papel lg:py-28"
      >
        <Container>
          <Etiqueta contraste className="text-papel/65">{d.incluye.eyebrow}</Etiqueta>
          <h2 id="que-incluye-titulo" className="display mt-6 max-w-5xl text-[8.5vw] md:text-[5vw] lg:text-[4rem]">
            <RevelarTitulo>{d.incluye.titulo}</RevelarTitulo>
          </h2>

          <ul className="mt-14 grid gap-px border border-papel/15 bg-papel/15 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
            {d.incluye.items.map((it, i) => (
              <li key={it.titulo} className="bg-tinta">
                <Revelar delay={(i % 3) * 0.08} className="group relative isolate h-full overflow-hidden p-8 lg:p-10">
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                    style={{ backgroundColor: servicio.color }}
                  />
                  <span aria-hidden className="block h-1 w-10" style={{ backgroundColor: servicio.color }} />
                  <h3 className="mt-8 text-2xl lg:text-3xl">{it.titulo}</h3>
                  <p className="mt-4 leading-relaxed opacity-70">{it.texto}</p>
                </Revelar>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 4. Que es y para quien es */}
      <section aria-labelledby="que-es-titulo" className="py-16 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Encabezado eyebrow={d.queEs.eyebrow} id="que-es-titulo">
                {d.queEs.titulo}
              </Encabezado>
              <Revelar>
                <p className="mt-8 text-lg leading-relaxed text-tinta/65">{d.queEs.definicion}</p>
              </Revelar>
            </div>
            <Revelar delay={0.1} className="lg:col-span-6 lg:pt-16">
              <h3 className="text-2xl lg:text-3xl">{d.queEs.paraQuienTitulo}</h3>
              <ul className="mt-8 border-t border-tinta/15">
                {d.queEs.paraQuien.map((p) => (
                  <li
                    key={p}
                    className="group flex items-start gap-4 border-b border-tinta/15 py-5 text-lg transition-[padding] duration-500 hover:pl-3"
                  >
                    <ArrowRight aria-hidden className="mt-1.5 size-4 shrink-0" style={{ color: servicio.color }} />
                    {p}
                  </li>
                ))}
              </ul>
            </Revelar>
          </div>
        </Container>
      </section>

      {/* 5. Por que impacta tus ventas */}
      <section aria-labelledby="por-que-titulo" className="border-t border-tinta/15 py-16 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Encabezado eyebrow={d.porQue.eyebrow} id="por-que-titulo">
                {d.porQue.titulo}
              </Encabezado>
              <Revelar>
                <p className="mt-8 text-lg leading-relaxed text-tinta/65">{d.porQue.texto}</p>
              </Revelar>
            </div>
            <Revelar delay={0.1} className="lg:col-span-6 lg:pt-16">
              <p className="text-2xl lg:text-3xl">{d.porQue.listaTitulo}</p>
              <ul className="mt-8 flex flex-col gap-5">
                {d.porQue.lista.map((l) => (
                  <li key={l} className="flex items-start gap-4 text-lg">
                    <span
                      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center ${textoSobreColor}`}
                      style={{ backgroundColor: servicio.color }}
                    >
                      <Check aria-hidden className="size-4" />
                    </span>
                    {l}
                  </li>
                ))}
              </ul>
            </Revelar>
          </div>

          <p className="display mt-20 max-w-6xl text-[6.5vw] md:text-[4vw] lg:text-[3.5rem]">
            <RevelarTitulo>
              <span className="text-human-animado inline-block pt-[0.14em] pb-[0.08em]">{d.porQue.frase}</span>
            </RevelarTitulo>
          </p>
        </Container>
      </section>

      <BandaMarca />

      {/* 6. Proyectos del servicio */}
      {proyectos.length > 0 && (
        <OtrosProyectos id="proyectos" eyebrow="Proyectos destacados" titulo={d.proyectos.titulo} proyectos={proyectos} />
      )}

      <Clientes />

      {/* 7. Preguntas frecuentes */}
      <section aria-labelledby="faq-titulo" className="py-16 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Encabezado eyebrow="Preguntas frecuentes" id="faq-titulo">
                Dudas sobre {d.nombreCorto.toLowerCase()}
              </Encabezado>
              <p className="mt-8 text-lg leading-relaxed text-tinta/65">
                ¿Tienes otra pregunta?{" "}
                <a
                  href={`https://wa.me/${contacto.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-tinta underline underline-offset-4"
                >
                  Escríbenos por WhatsApp
                </a>
                .
              </p>
            </div>
            <Revelar delay={0.1} className="lg:col-span-7">
              <PreguntasFrecuentes preguntas={d.faqs} />
            </Revelar>
          </div>
        </Container>
      </section>

      {/* 8. Otros servicios: filas como en el Home. */}
      <section aria-labelledby="otros-servicios-titulo" className="pb-16 lg:pb-28">
        <Container>
          <Encabezado eyebrow="Servicios" id="otros-servicios-titulo">
            Otros servicios de marketing digital
          </Encabezado>
          <ul className="mt-14 border-b border-tinta/15">
            {otros.map((s) => (
              <li key={s.href}>
                <Link
                  href={rutaNueva(s)}
                  className={`group relative isolate flex items-center justify-between gap-6 overflow-hidden border-t border-tinta/15 py-7 transition-colors duration-500 lg:py-9 ${hoverTexto(s.color)}`}
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-y-100"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="display text-xl md:text-3xl lg:px-4 lg:text-4xl">{s.titulo}</span>
                  <span className="mr-0 flex size-12 shrink-0 items-center justify-center border border-current/30 transition-transform duration-500 group-hover:-rotate-45 lg:mr-4 lg:size-16">
                    <ArrowRight aria-hidden className="size-5 lg:size-6" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <LeadForm {...cta} />
    </article>
  );
}

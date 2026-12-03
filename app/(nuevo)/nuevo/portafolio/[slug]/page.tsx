import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Container } from "@/components/nuevo/layout/Container";
import { BandaMarca } from "@/components/nuevo/marca/BandaMarca";
import { Etiqueta } from "@/components/nuevo/marca/Etiqueta";
import { Revelar as RevelarTitulo } from "@/components/nuevo/marca/Revelar";
import { DetallesProyecto } from "@/components/nuevo/portafolio/DetallesProyecto";
import { OtrosProyectos } from "@/components/nuevo/portafolio/OtrosProyectos";
import { PortadaCaso } from "@/components/nuevo/portafolio/PortadaCaso";
import { Revelar } from "@/components/nuevo/portafolio/Revelar";
import { AgenciaMarketingDigital } from "@/components/nuevo/sections/agencia-marketing-digital";
import { Clientes } from "@/components/nuevo/sections/clientes";
import { LeadForm } from "@/components/nuevo/sections/lead-form";
import { Servicios } from "@/components/nuevo/sections/servicios";
import { ctasPorServicio } from "@/lib/ctas";
import {
  PORTAFOLIO_ASPECT,
  getProyecto,
  otrosProyectos,
  portafolio,
  rutaProyecto,
  type Proyecto,
} from "@/lib/portafolio";

/**
 * Caso de portafolio con el diseno nuevo. Misma estructura y mismo copy que
 * app/(sitio)/portafolio/[slug]; es una propuesta y no se indexa.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return portafolio.map((p) => ({ slug: p.slug }));
}

function descripcion(p: Proyecto) {
  return (
    p.resumen ??
    `${p.servicio} para ${p.nombre}. Caso de éxito de Human Marketing, agencia de marketing digital en Monterrey.`
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/nuevo/portafolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProyecto(slug);
  if (!p) return {};
  return {
    title: `${p.nombre} · ${p.servicio}`,
    description: descripcion(p),
    alternates: { canonical: rutaProyecto(p) },
    robots: { index: false, follow: false },
  };
}

/** Bloque del caso: etiqueta a la izquierda y el texto grande a la derecha. */
function Bloque({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <Revelar className="grid gap-6 border-t border-tinta/15 pt-10 lg:grid-cols-12">
      <h2 className="lg:col-span-4">
        <Etiqueta as="span">{titulo}</Etiqueta>
      </h2>
      <p className="text-2xl leading-snug lg:col-span-8 lg:text-4xl">{texto}</p>
    </Revelar>
  );
}

export default async function CasoNuevoPage({ params }: PageProps<"/nuevo/portafolio/[slug]">) {
  const { slug } = await params;
  const p = getProyecto(slug);
  if (!p) notFound();

  const cta = p.ctaServicio ? ctasPorServicio[p.ctaServicio] : undefined;
  const tieneHistoria = Boolean(p.reto || p.solucion || p.resultados?.length);

  return (
    <article>
      <header className="pt-10 pb-12 lg:pt-16 lg:pb-16">
        <Container>
          <Link
            href="/nuevo/portafolio"
            className="group/back inline-flex items-center gap-2 text-xs tracking-[0.2em] text-tinta/55 uppercase transition-colors hover:text-tinta"
          >
            <ArrowLeft className="size-4 transition-transform group-hover/back:-translate-x-1" />
            Portafolio
          </Link>

          <div className="mt-12">
            <Etiqueta>{p.servicio}</Etiqueta>
          </div>
          <h1 className="display mt-6 text-[13vw] md:text-[10vw] lg:text-[9rem]">
            <RevelarTitulo>{p.nombre}</RevelarTitulo>
          </h1>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-16">
            <div className="lg:col-span-7">
              {p.resumen && (
                <Revelar delay={0.1}>
                  <p className="max-w-2xl text-xl leading-relaxed text-tinta/75 lg:text-2xl">{p.resumen}</p>
                </Revelar>
              )}

              {p.etiquetas && p.etiquetas.length > 0 && (
                <Revelar delay={0.15}>
                  <ul aria-label="Servicios del proyecto" className="mt-8 flex flex-wrap gap-2">
                    {p.etiquetas.map((e) => (
                      <li
                        key={e}
                        className="border border-tinta/20 px-4 py-2 text-xs tracking-[0.15em] uppercase"
                      >
                        {e}
                      </li>
                    ))}
                  </ul>
                </Revelar>
              )}
            </div>

            <Revelar delay={0.2} className="lg:col-span-5">
              <DetallesProyecto
                filas={[
                  { etiqueta: "Cliente", valor: p.cliente ?? p.nombre },
                  ...(p.industria ? [{ etiqueta: "Industria", valor: p.industria }] : []),
                  { etiqueta: "Servicios", valor: p.servicios ?? [p.servicio] },
                  ...(p.anio ? [{ etiqueta: "Año", valor: p.anio }] : []),
                ]}
              />
            </Revelar>
          </div>
        </Container>
      </header>

      <Container>
        <div className="relative">
          <PortadaCaso imagen={p.portada} nombre={p.nombre} />
          {/* Franja de marca en el canto de la portada. */}
          <span aria-hidden className="franjas-h absolute inset-x-0 -bottom-1.5 h-1.5" />
        </div>
      </Container>

      {tieneHistoria && (
        <section aria-label="El caso" className="py-16 lg:py-28">
          <Container>
            <div className="flex flex-col gap-14">
              {p.reto && <Bloque titulo="El reto" texto={p.reto} />}
              {p.solucion && <Bloque titulo="Lo que hicimos" texto={p.solucion} />}
              {p.resultados && p.resultados.length > 0 && (
                <Revelar className="grid gap-6 border-t border-tinta/15 pt-10 lg:grid-cols-12">
                  <h2 className="lg:col-span-4">
                    <Etiqueta as="span">Resultados</Etiqueta>
                  </h2>
                  <dl className="grid grid-cols-2 gap-px border border-tinta/15 bg-tinta/15 lg:col-span-8 lg:grid-cols-3">
                    {p.resultados.map((r) => (
                      <div key={r.etiqueta} className="bg-papel p-6 lg:p-8">
                        <dt className="sr-only">{r.etiqueta}</dt>
                        <dd>
                          <span className="display block text-5xl lg:text-7xl" style={{ color: p.color }}>
                            {r.valor}
                          </span>
                          <span className="mt-3 block text-tinta/65">{r.etiqueta}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Revelar>
              )}
            </div>
          </Container>
        </section>
      )}

      {p.galeria.length > 0 && (
        <section aria-label="Galería" className={tieneHistoria ? "pb-16 lg:pb-28" : "py-10 lg:py-16"}>
          <Container>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {p.galeria.map((img, i) => {
                // Impar al final: la ultima ocupa todo el ancho para no dejar hueco.
                const ancha = p.galeria.length % 2 === 1 && i === p.galeria.length - 1;
                return (
                  <li key={img.src} className={ancha ? "md:col-span-2" : undefined}>
                    <Revelar delay={ancha ? 0 : (i % 2) * 0.1}>
                      <div
                        className="group relative overflow-hidden bg-tinta/5"
                        style={{ aspectRatio: PORTAFOLIO_ASPECT }}
                      >
                        <Image
                          src={img.src}
                          alt={img.alt ?? ""}
                          fill
                          quality={82}
                          sizes={ancha ? "(min-width: 1450px) 1322px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                          className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        />
                      </div>
                    </Revelar>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      <BandaMarca />
      <OtrosProyectos proyectos={otrosProyectos(p.slug)} />
      <AgenciaMarketingDigital eyebrow="Sobre Nosotros" nivel="h2" />
      <Clientes />
      <Servicios />

      <LeadForm {...cta} />
    </article>
  );
}

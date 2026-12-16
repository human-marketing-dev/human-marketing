import type { Metadata } from "next";

import { Reviews } from "@/components/nuevo/home/Reviews";
import { Container } from "@/components/nuevo/layout/Container";
import { BandaMarca } from "@/components/nuevo/marca/BandaMarca";
import { Etiqueta } from "@/components/nuevo/marca/Etiqueta";
import { Revelar as RevelarTitulo } from "@/components/nuevo/marca/Revelar";
import { GaleriaPortafolio } from "@/components/nuevo/portafolio/GaleriaPortafolio";
import { Revelar } from "@/components/nuevo/portafolio/Revelar";
import { AgenciaMarketingDigital } from "@/components/nuevo/sections/agencia-marketing-digital";
import { Clientes } from "@/components/nuevo/sections/clientes";
import { LeadForm } from "@/components/nuevo/sections/lead-form";
import { Servicios } from "@/components/nuevo/sections/servicios";
import { VideosDestacados } from "@/components/nuevo/sections/videos-destacados";
import { portafolio } from "@/lib/portafolio";

/**
 * Portafolio con el diseno nuevo. Misma estructura y mismo copy que
 * app/(sitio)/portafolio; es una propuesta y no se indexa.
 */
export const metadata: Metadata = {
  title: "Portafolio",
  description:
    "Proyectos de Human Marketing: identidad de marca, sitios web, e-commerce y campañas inmobiliarias para empresas en Monterrey y México.",
  alternates: { canonical: "/portafolio" },
  robots: { index: false, follow: false },
};

export default function PortafolioNuevoPage() {
  return (
    <>
      <section className="pt-12 pb-12 lg:pt-20 lg:pb-20">
        <Container>
          <Etiqueta>Portafolio</Etiqueta>
          {/* TODO(copy): validar titulo y bajada. */}
          <h1 className="display mt-8 max-w-6xl text-[9vw] md:text-[6.4vw] lg:text-[5.75rem]">
            <RevelarTitulo>Marcas, sitios y campañas que hemos construido</RevelarTitulo>
          </h1>
          <Revelar delay={0.15}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-tinta/65 lg:text-xl">
              Identidad visual, desarrollo web y campañas para empresas B2B,
              industriales, inmobiliarias y de consumo.
            </p>
          </Revelar>
        </Container>
      </section>

      <section aria-label="Proyectos" className="pb-8">
        <Container>
          <GaleriaPortafolio proyectos={portafolio} />
        </Container>
      </section>

      <BandaMarca />
      <VideosDestacados />
      <AgenciaMarketingDigital eyebrow="Sobre Nosotros" nivel="h2" />
      <Clientes />
      <Servicios />
      <Reviews />
      <LeadForm />
    </>
  );
}

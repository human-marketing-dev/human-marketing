import type { Metadata } from "next";
import { Hero } from "@/components/nuevo/sections/hero";
import { AgenciaMarketingDigital } from "@/components/nuevo/sections/agencia-marketing-digital";
import { Clientes } from "@/components/nuevo/sections/clientes";
import { Portafolio } from "@/components/nuevo/sections/portafolio";
import { Servicios } from "@/components/nuevo/sections/servicios";
import { VideosDestacados } from "@/components/nuevo/sections/videos-destacados";
import { LeadForm } from "@/components/nuevo/sections/lead-form";
import { Reviews } from "@/components/nuevo/home/Reviews";
import { BandaMarca } from "@/components/nuevo/marca/BandaMarca";

// TODO: title absoluto y description con las keywords del Home
// export const metadata: Metadata = { title: { absolute: "..." }, description: "..." };

export const metadata: Metadata = {
  title: "Propuesta de diseño",
  robots: { index: false, follow: false },
};

export default function Home() {
  return (
    <>
      <Hero />
      <AgenciaMarketingDigital />
      <Clientes />
      <Servicios />
      <BandaMarca />
      <Portafolio />
      <VideosDestacados />
      <Reviews />
      <LeadForm />
    </>
  );
}

import { Hero } from "@/components/sections/hero";
import { AgenciaMarketingDigital } from "@/components/sections/agencia-marketing-digital";
import { Clientes } from "@/components/sections/clientes";
import { Portafolio } from "@/components/sections/portafolio";
import { Servicios } from "@/components/sections/servicios";
import { VideosDestacados } from "@/components/sections/videos-destacados";
import { LeadForm } from "@/components/sections/lead-form";
import { Reviews } from "@/components/home/Reviews";
import { BandaMarca } from "@/components/marca/BandaMarca";

// TODO: title absoluto y description con las keywords del Home
// export const metadata: Metadata = { title: { absolute: "..." }, description: "..." };

// Los numeros de seccion "(01)…(07)" son solo del Home: los mismos bloques
// reusados en otras paginas no los llevan.
export default function Home() {
  return (
    <>
      <Hero />
      <AgenciaMarketingDigital numero="01" />
      <Clientes numero="02" />
      <Servicios numero="03" />
      <BandaMarca />
      <Portafolio numero="04" />
      <VideosDestacados numero="05" />
      <Reviews numero="06" />
      <LeadForm numero="07" />
    </>
  );
}

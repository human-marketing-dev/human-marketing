import type { Metadata } from "next";

import { CajasContacto } from "@/components/nuevo/layout/CajasContacto";
import { Container } from "@/components/nuevo/layout/Container";
import { LetrasQueCaen } from "@/components/nuevo/marca/LetrasQueCaen";
import { LeadForm } from "@/components/nuevo/sections/lead-form";

export const metadata: Metadata = {
  title: "Contacto",
  robots: { index: false, follow: false },
};

export default function Contacto() {
  return (
    <>
      <LeadForm />
      {/* Cajas de contacto y las letras del logotipo que caen: solo viven en
          esta pagina. Sobre la misma superficie oscura del formulario. */}
      <div className="bg-surface-dark text-white">
        <Container>
          <CajasContacto />
          <div className="pt-16 pb-10 md:pb-16">
            <LetrasQueCaen />
          </div>
        </Container>
      </div>
    </>
  );
}

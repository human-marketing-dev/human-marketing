import type { Metadata } from "next";

import { CajasContacto } from "@/components/nuevo/layout/CajasContacto";
import { Container } from "@/components/nuevo/layout/Container";
import { LetrasQueCaen } from "@/components/nuevo/marca/LetrasQueCaen";
import { LeadForm } from "@/components/nuevo/sections/lead-form";
import { QueSigue } from "@/components/nuevo/sections/que-sigue";

export const metadata: Metadata = {
  title: "Contacto",
  robots: { index: false, follow: false },
};

export default function Contacto() {
  return (
    <>
      {/* Hero + formulario a la izquierda y cajas de contacto a la derecha. */}
      <LeadForm
        titulo="Hablemos de tu marca"
        texto="Cuéntanos qué quieres lograr. Revisamos tu caso y te proponemos cómo convertir tus canales digitales en un motor real de oportunidades comerciales."
        pagina={{
          eyebrow: "Contacto",
          // TODO(copy): confirmar el tiempo de respuesta con el equipo.
          nota: "Te contestamos en menos de 24 h",
          lateral: <CajasContacto columna />,
        }}
      />

      <QueSigue />

      {/* Las letras del logotipo que caen: solo viven en esta pagina. */}
      <div className="bg-surface-dark text-white">
        <Container>
          <div className="pt-16 pb-10 md:pb-16">
            <LetrasQueCaen />
          </div>
        </Container>
      </div>
    </>
  );
}

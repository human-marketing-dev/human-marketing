import { ArrowRight } from "lucide-react";

import { Container } from "@/components/nuevo/layout/Container";
import { Etiqueta } from "@/components/nuevo/marca/Etiqueta";
import { IconoMarca } from "@/components/nuevo/marca/IconoMarca";

// TODO(copy): textos provisionales; confirmar tiempos con el equipo.
const PASOS = [
  {
    titulo: "Nos escribes",
    texto:
      "Cuéntanos de tu empresa y qué quieres lograr, por el formulario, WhatsApp o correo.",
  },
  {
    titulo: "Agendamos una llamada",
    texto:
      "Platicamos de tus objetivos, tu mercado y tus canales actuales para entender dónde están las oportunidades.",
  },
  {
    titulo: "Te mandamos propuesta",
    texto:
      "Recibes una propuesta clara: qué haremos, en cuánto tiempo y cómo vamos a medir los resultados.",
  },
];

/**
 * Contacto / ¿Que sigue?
 * Tres pasos sin numeros (al usuario no le gustan los 01/02/03): el orden lo
 * cuentan las flechas entre tarjetas.
 */
export function QueSigue() {
  return (
    <section aria-labelledby="que-sigue-titulo" className="w-full py-20 lg:py-28">
      <Container>
        <Etiqueta>El proceso</Etiqueta>
        <h2 id="que-sigue-titulo" className="display mt-6 text-[9vw] sm:text-5xl lg:text-[3.4rem]">
          ¿Qué sigue?
        </h2>

        <ol className="mt-12 grid grid-cols-1 gap-3 lg:mt-16 lg:grid-cols-3">
          {PASOS.map((paso, i) => (
            <li
              key={paso.titulo}
              className="group relative flex min-h-64 flex-col justify-between gap-10 border border-tinta/15 p-6 transition-colors hover:bg-tinta hover:text-papel md:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <IconoMarca
                  icono="mano"
                  className="h-10 w-auto transition-transform duration-500 group-hover:-rotate-12 group-hover:invert"
                />
                {i < PASOS.length - 1 ? (
                  <ArrowRight aria-hidden className="size-6 opacity-40 transition-transform group-hover:translate-x-1 group-hover:opacity-100 lg:block" />
                ) : null}
              </div>
              <div>
                <h3 className="display text-2xl md:text-3xl">{paso.titulo}</h3>
                <p className="mt-3 leading-relaxed opacity-70">{paso.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

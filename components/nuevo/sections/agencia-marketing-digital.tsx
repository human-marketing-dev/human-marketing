import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/nuevo/layout/Container";
import { ArrowUpRight } from "lucide-react";

import { Calcomania } from "@/components/nuevo/marca/Calcomania";
import { Etiqueta } from "@/components/nuevo/marca/Etiqueta";
import { Revelar } from "@/components/nuevo/marca/Revelar";
import { Subrayado } from "@/components/nuevo/marca/Subrayado";

type Props = {
  /** Texto del eyebrow sobre el logotipo en degradado. */
  eyebrow?: string;
  /**
   * En el Home el eyebrow es el h1 de la pagina. En cualquier otra pagina ya
   * hay un h1, asi que ahi se pinta como h2.
   */
  nivel?: "h1" | "h2";
  /** Numero de seccion del eyebrow, solo en el Home. */
  numero?: string;
};

export function AgenciaMarketingDigital({
  eyebrow = "Agencia de Marketing Digital",
  nivel = "h1",
  numero,
}: Props = {}) {
  return (
    <section
      id="agencia-marketing-digital"
      aria-labelledby="agencia-marketing-digital-titulo"
      className="relative overflow-hidden py-20 lg:py-32"
    >
      <Container>
        <Etiqueta
          as={nivel}
          id="agencia-marketing-digital-titulo"
          numero={numero}
        >
          {eyebrow}
        </Etiqueta>

        {/* El nombre de la marca a todo el ancho: es el gesto principal del
            diseno. vw y no rem para que siempre llene la fila. */}
        <p className="relative mt-8 -ml-[0.04em]">
          <Revelar>
            <span className="display text-human-animado inline-block pt-[0.04em] pb-[0.1em] text-[14.5vw] xl:text-[12.4rem]">
              Human Marketing&reg;
            </span>
          </Revelar>

          {/* Calcomanias pegadas al nombre: repiten datos del parrafo de
              abajo, no agregan copy nuevo. */}
          <Calcomania
            forma="estrella"
            fondo="#fffa00"
            giro={-14}
            className="top-[-20%] right-[1%] w-[18vw] text-[2.7vw] md:top-[-6%] md:right-auto md:left-[38%] text-black uppercase md:w-[11vw] md:text-[1.5vw] xl:w-36 xl:text-xl"
          >
            Desde
            <br />
            2017
          </Calcomania>
          <Calcomania
            fondo="#1e28c8"
            giro={7}
            className="top-[40%] right-[2%] hidden text-white sm:flex sm:text-[2vw] md:text-[1.35vw] xl:text-lg"
          >
            B2B · Industrial · Inmobiliario
          </Calcomania>
          <Calcomania
            forma="bandera"
            fondo="#dc015b"
            giro={-5}
            className="right-[4%] bottom-[-26%] text-[3.2vw] text-white uppercase md:right-auto md:bottom-[2%] md:left-[22%] md:text-[1.5vw] xl:text-xl"
          >
            Leads medibles
          </Calcomania>
        </p>

        <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className="flex justify-center lg:col-span-4 lg:justify-start">
            <div className="relative w-full max-w-[18rem] lg:max-w-sm">
            <Image
              src="/logos/human-marketing-logo-about-us.webp"
              alt="Human Marketing"
              width={1080}
              height={1080}
              sizes="(min-width: 1024px) 30vw, 70vw"
              className="animate-giro h-auto w-full dark:invert"
            />
            </div>
          </div>

          <div className="lg:col-span-8">
            <p className="text-2xl leading-[1.2] text-tinta md:text-4xl">
              Human Marketing&reg; es una agencia de marketing digital
              especializada en{" "}
              <Subrayado color="#1e28c8">prospecci&oacute;n comercial</Subrayado>{" "}
              para empresas B2B, industriales e inmobiliarias.{" "}
              <span className="text-tinta/45">
                Desde 2017 hemos ayudado a empresas a transformar sus canales
                digitales en sistemas reales de generaci&oacute;n de leads
                &mdash;con enfoque en{" "}
                <Subrayado color="#ffd93c" trazo="marcador" className="text-tinta">
                  resultados medibles
                </Subrayado>{" "}
                y rentables.
              </span>
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/servicios"
                className="group/cta inline-flex h-14 items-center justify-center gap-3 rounded-none bg-tinta px-8 text-sm tracking-[0.15em] text-papel uppercase transition-colors hover:bg-[#fffa00] hover:text-black"
              >
                CONOCER M&Aacute;S
                <ArrowUpRight className="size-4 transition-transform group-hover/cta:rotate-45" />
              </Link>
              <Link
                href="/nuevo#contacto"
                className="group/cta inline-flex h-14 items-center justify-center gap-3 rounded-none border border-tinta/25 px-8 text-sm tracking-[0.15em] uppercase transition-colors hover:border-tinta hover:bg-tinta hover:text-papel"
              >
                COTIZAR UN SERVICIO
                <ArrowUpRight className="size-4 transition-transform group-hover/cta:rotate-45" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

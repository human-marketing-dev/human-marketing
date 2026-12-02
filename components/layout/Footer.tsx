import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { Container } from "@/components/layout/Container";
import { HoraLocal } from "@/components/layout/HoraLocal";
import { RuixenGradientFooter } from "@/components/ui/ruixen-gradient-footer";
import {
  BehanceIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  VimeoIcon,
} from "@/components/ui/social-icons";
import { contacto, site } from "@/lib/site";

/**
 * Viñeta con el ícono de marca. Usa el archivo recortado a su bounding box:
 * el original trae 82% de lienzo transparente y a este tamaño la tinta
 * quedaría diminuta. `alt=""` + `aria-hidden` para que el lector de pantalla
 * no anuncie "mano" delante de cada elemento de la lista.
 */
function Item({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <Image
        src="/icon/human-marketing-hand-icon-white-trim.webp"
        alt=""
        aria-hidden
        width={473}
        height={451}
        className="mt-1 w-5 shrink-0 opacity-60"
      />
      <span>{children}</span>
    </li>
  );
}

function Titulo({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-4 text-sm tracking-widest text-white/50 uppercase">
      {children}
    </h3>
  );
}


/** "5218144914316" -> "+52 81 4491 4316" (lada MX con el 1 de movil fuera). */
function telefonoLegible(wa: string) {
  const d = wa.replace(/^521/, "");
  return `+52 ${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}`;
}

/** Caja grande de contacto, a todo lo ancho en movil y en tercios en escritorio. */
function Caja({
  etiqueta,
  valor,
  href,
  externa = false,
}: {
  etiqueta: string;
  valor: string;
  href: string;
  externa?: boolean;
}) {
  return (
    <a
      href={href}
      {...(externa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group/caja relative flex min-h-36 flex-col justify-between gap-6 overflow-hidden rounded-[1.5rem] border border-white/15 p-6 transition-colors hover:border-transparent md:p-8"
    >
      <span
        aria-hidden
        className="franjas-h absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-out group-hover/caja:scale-y-100"
      />
      <span className="relative flex items-center justify-between text-xs tracking-[0.2em] text-white/50 uppercase transition-colors group-hover/caja:text-black/70">
        {etiqueta}
        <ArrowUpRight className="size-5 transition-transform group-hover/caja:rotate-45" />
      </span>
      <span className="relative text-2xl break-all transition-colors group-hover/caja:text-black md:text-3xl">
        {valor}
      </span>
    </a>
  );
}

const enlace = "text-white/80 transition-colors hover:text-white";

const REDES = [
  { nombre: "Instagram", href: "https://www.instagram.com/humanmarketingmx/", Icono: InstagramIcon },
  { nombre: "Facebook", href: "https://www.facebook.com/humanmarketingmx/", Icono: FacebookIcon },
  { nombre: "LinkedIn", href: "https://www.linkedin.com/company/humanmarketingmx/", Icono: LinkedInIcon },
  { nombre: "Behance", href: "https://www.behance.net/humanmarketing", Icono: BehanceIcon },
  { nombre: "Vimeo", href: "https://vimeo.com/humanmarketing", Icono: VimeoIcon },
];

export function Footer() {
  return (
    <RuixenGradientFooter className="bg-surface-dark w-full text-white">
      <Container>
        <div className="grid grid-cols-1 gap-3 pt-16 md:grid-cols-3">
          <Caja
            etiqueta="WhatsApp"
            valor={telefonoLegible(contacto.whatsapp)}
            href={`https://wa.me/${contacto.whatsapp}`}
            externa
          />
          <Caja
            etiqueta="Correo Electrónico"
            valor={contacto.correo}
            href={`mailto:${contacto.correo}`}
          />
          <Caja etiqueta="Google Maps" valor="Monterrey, N.L." href={contacto.google} externa />
        </div>

        <div className="grid grid-cols-1 gap-8 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <Link href="/" aria-label="Human Marketing, ir al inicio">
              <Image
                src="/logos/human-marketing-logo-about-us.webp"
                alt="Human Marketing"
                width={1080}
                height={1080}
                sizes="160px"
                className="animate-giro h-auto w-32 invert"
              />
            </Link>
          </div>

          <div>
            <Titulo>Datos de Contacto</Titulo>
            <ul className="list-none space-y-3">
              <Item>
                <a
                  href={`https://wa.me/${contacto.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={enlace}
                >
                  WhatsApp
                </a>
              </Item>
              <Item>
                <a href={`mailto:${contacto.correo}`} className={enlace}>
                  Correo Electrónico
                </a>
              </Item>
              <Item>
                <a
                  href={contacto.google}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={enlace}
                >
                  Google Maps
                </a>
              </Item>
            </ul>
          </div>

          <div>
            <Titulo>Navegación</Titulo>
            <ul className="list-none space-y-3">
              <Item>
                <Link href="/servicios" className={enlace}>
                  Servicios
                </Link>
              </Item>
              <Item>
                <Link href="/nosotros" className={enlace}>
                  Nosotros
                </Link>
              </Item>
              <Item>
                <Link href="/portafolio" className={enlace}>
                  Portafolio
                </Link>
              </Item>
              <Item>
                <Link href="/blog" className={enlace}>
                  Blog
                </Link>
              </Item>
            </ul>
          </div>

          <div>
            <Titulo>Recursos</Titulo>
            <ul className="list-none space-y-3">
              {/* TODO(ruta): falta destino del portal para clientes. */}
              <Item>
                <a href="#" className={enlace}>
                  Portal para Clientes
                </a>
              </Item>
              <Item>
                <Link href="/aviso-de-privacidad" className={enlace}>
                  Aviso de Privacidad
                </Link>
              </Item>
              {/* TODO(ruta): falta destino de términos del servicio. */}
              <Item>
                <a href="#" className={enlace}>
                  Términos del Servicio
                </a>
              </Item>
            </ul>
          </div>

          <div>
            <Titulo>Redes Sociales</Titulo>
            <ul className="flex list-none flex-wrap gap-2">
              {REDES.map(({ nombre, href, Icono }) => (
                <li key={nombre}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={nombre}
                    className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white/80 ring-1 ring-white/15 transition-colors hover:bg-white/20 hover:text-white"
                  >
                    <Icono className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Wordmark a todo el ancho: cierre del sitio. */}
        <div aria-hidden className="flex items-end gap-[1.5%] border-t border-white/10 pt-10 pb-6 md:pt-16">
          <Image
            src="/logos/Logo_human_marketing_B.webp"
            alt=""
            width={581}
            height={423}
            sizes="15vw"
            className="h-auto w-[15.3%] shrink-0"
          />
          <Image
            src="/logos/Logo_human_marketing_C.webp"
            alt=""
            width={4392}
            height={594}
            sizes="85vw"
            className="h-auto min-w-0 flex-1 invert"
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {site.name}. Todos los derechos
            reservados.
          </p>
          <HoraLocal className="text-xs tracking-[0.2em] text-white/70 uppercase" />
        </div>
      </Container>
    </RuixenGradientFooter>
  );
}

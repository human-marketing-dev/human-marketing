import { ArrowUpRight } from "lucide-react";

import { contacto } from "@/lib/site";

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
      className="group/caja relative flex min-h-36 flex-col justify-between gap-6 overflow-hidden rounded-none border border-white/15 p-6 transition-colors hover:border-transparent md:p-8"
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

/** Las tres cajas grandes de contacto (WhatsApp, correo y mapa).
 *  `columna` las apila, para ponerlas junto al formulario. */
export function CajasContacto({ columna = false }: { columna?: boolean } = {}) {
  return (
    <div className={columna ? "grid grid-cols-1 gap-3 text-white" : "grid grid-cols-1 gap-3 text-white md:grid-cols-3"}>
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
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { InterruptorTema } from "@/components/nuevo/layout/InterruptorTema";
import { LogoHuman } from "@/components/nuevo/marca/Logo";

import { Container } from "@/components/nuevo/layout/Container";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/nuevo/ui/dialog";
import { mainNav } from "@/lib/site";

/** En la propuesta, Inicio y Portafolio se quedan dentro de /nuevo. */
const enlace = (href: string) =>
  href === "/" ? "/nuevo" : href === "/portafolio" ? "/nuevo/portafolio" : href;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/nuevo" : pathname.startsWith(enlace(href));
}

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Cerrar al navegar. Ajuste de estado durante el render (el patron que
  // recomienda React), no un efecto: el Dialog no se entera del cambio de ruta
  // por si solo y los Link ya cubren solo el click, no el back del navegador.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  // Barra flotante tipo pastilla, con vidrio oscuro. La altura sigue saliendo
  // de --header-height para que el scroll-padding de los anchors cuadre.
  return (
    <header className="sticky top-3 z-50 mx-auto mt-3 mb-3 w-full max-w-site px-6 md:px-10 lg:px-16">
      <div className="rounded-none border border-tinta/10 bg-papel/70 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur-xl">
        <div className="flex h-[var(--header-height)] items-center justify-between gap-8 pr-2 pl-5 md:pl-7">
          <Link
            href="/nuevo"
            aria-label="Human Marketing, ir al inicio"
            className="shrink-0"
          >
            <LogoHuman priority className="h-5 lg:h-6" />
          </Link>

          <nav aria-label="Navegación principal" className="hidden md:block">
            <ul className="flex items-center gap-1 text-sm tracking-wide uppercase">
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={enlace(item.href)}
                      aria-current={active ? "page" : undefined}
                      className={
                        active
                          ? "rounded-none bg-amarillo px-4 py-2 text-black"
                          : "rounded-none px-4 py-2 text-tinta/60 transition-colors hover:bg-amarillo hover:text-black"
                      }
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
          <InterruptorTema />
          <Link
            href="/nuevo/contacto"
            className="group/cta hidden h-[calc(var(--header-height)-16px)] items-center gap-2 rounded-none bg-tinta px-5 text-sm tracking-wide text-papel uppercase transition-colors hover:bg-[#fffa00] hover:text-black lg:flex"
          >
            Cotizar un servicio
            <ArrowUpRight className="size-4 transition-transform group-hover/cta:rotate-45" />
          </Link>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              aria-label="Abrir menú"
              className="text-foreground mr-3 md:hidden"
            >
              <Menu className="size-6" />
            </DialogTrigger>

            {/* z-60 para ganarle al z-50 del header. Radix bloquea el scroll del
                body y atrapa el foco mientras esta abierto. */}
            <DialogContent
              showCloseButton={false}
              aria-describedby={undefined}
              className="bg-background top-0 left-0 z-60 h-dvh max-w-none translate-x-0 translate-y-0 gap-0 rounded-none p-0 ring-0 sm:max-w-none"
            >
              <DialogTitle className="sr-only">
                Navegación principal
              </DialogTitle>

              <Container>
                <div className="flex h-[var(--header-height)] items-center justify-between">
                  <LogoHuman className="h-5" />
                  <DialogClose
                    aria-label="Cerrar menú"
                    className="text-foreground"
                  >
                    <X className="size-6" />
                  </DialogClose>
                </div>

                <nav aria-label="Navegación principal">
                  <ul className="display flex flex-col gap-4 pt-10 text-5xl">
                    {mainNav.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={enlace(item.href)}
                          aria-current={
                            isActive(pathname, item.href) ? "page" : undefined
                          }
                          onClick={() => setOpen(false)}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </Container>
            </DialogContent>
          </Dialog>
          </div>
        </div>
      </div>
    </header>
  );
}

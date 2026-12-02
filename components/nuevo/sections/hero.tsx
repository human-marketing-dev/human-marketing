import { Sello } from "@/components/nuevo/marca/Sello";
import { HeroOnda } from "@/components/nuevo/ui/hero-onda";

/** Hero a todo lo ancho y sin caja: la onda corre de borde a borde. */
export function Hero() {
  return (
    <section aria-label="Proyectos destacados" className="relative w-full">
      <HeroOnda />
      <Sello className="absolute bottom-3 left-1/2 z-[200] size-24 -translate-x-1/2 md:bottom-5 md:size-32" />
    </section>
  );
}

import { Sello } from "@/components/marca/Sello";
import { HeroOnda } from "@/components/ui/hero-onda";

export function Hero() {
  return (
    <section
      aria-label="Proyectos destacados"
      className="relative mx-auto w-full max-w-site px-3 md:px-6"
    >
      <HeroOnda />
      {/* Sello montado a caballo sobre el borde inferior del hero. */}
      <Sello className="absolute bottom-0 left-1/2 z-20 size-24 -translate-x-1/2 translate-y-1/2 md:size-36" />
    </section>
  );
}

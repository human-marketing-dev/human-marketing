import { Sello } from "@/components/marca/Sello";
import { HeroEscenario } from "@/components/ui/hero-escenario";

export function Hero() {
  return (
    <section
      aria-label="Proyectos destacados"
      className="relative mx-auto w-full max-w-site px-3 md:px-6"
    >
      <HeroEscenario />
      {/* Sello montado a caballo sobre el borde inferior del hero. */}
      <Sello className="absolute bottom-0 left-8 z-20 size-24 translate-y-1/2 md:left-1/2 md:size-36 md:-translate-x-1/2" />
    </section>
  );
}

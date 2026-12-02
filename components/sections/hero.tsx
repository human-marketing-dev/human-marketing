import { Sello } from "@/components/marca/Sello";
import { HeroSlider } from "@/components/ui/hero-slider";

export function Hero() {
  return (
    <section
      aria-label="Proyectos destacados"
      className="relative mx-auto w-full max-w-site px-3 md:px-6"
    >
      <HeroSlider />
      {/* Sello montado a caballo sobre el borde inferior del slider. */}
      <Sello className="absolute bottom-0 left-8 z-20 size-24 translate-y-1/2 md:left-1/2 md:size-36 md:-translate-x-1/2" />
    </section>
  );
}

import { HeroSlider } from "@/components/ui/hero-slider";

export function Hero() {
  return (
    <section
      aria-label="Proyectos destacados"
      className="mx-auto w-full max-w-site px-3 md:px-6"
    >
      <HeroSlider />
    </section>
  );
}

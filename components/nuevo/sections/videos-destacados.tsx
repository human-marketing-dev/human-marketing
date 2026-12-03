import { Container } from "@/components/nuevo/layout/Container";
import { VideoShowcase } from "@/components/nuevo/ui/video-showcase";
import { featuredVideos } from "@/lib/videos";

export function VideosDestacados({ numero }: { numero?: string } = {}) {
  return (
    <section id="videos" aria-label="Videos destacados" className="overflow-x-clip py-16 lg:py-24">
      <Container>
        <VideoShowcase
          videos={featuredVideos}
          title="Videos Destacados"
          ctaLabel="Explorar videos"
          // TODO(ctaHref): definir destino. Candidato: /portafolio filtrado por video.
          ctaHref="#"
          numero={numero}
        />
      </Container>
    </section>
  );
}

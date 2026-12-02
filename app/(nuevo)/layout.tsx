import type { Metadata } from "next";
import localFont from "next/font/local";

import { Footer } from "@/components/nuevo/layout/Footer";
import { Header } from "@/components/nuevo/layout/Header";
import { WhatsAppFlotante } from "@/components/nuevo/layout/WhatsAppFlotante";
import { site } from "@/lib/site";
import "./nuevo.css";
import { cn } from "@/lib/utils";

const humanSans = localFont({
  src: "../fonts/HumanSans-Regular.woff2",
  variable: "--font-human-sans",
  weight: "400",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  // Propuesta en revision: que Google no la indexe ni la confunda con el home.
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    url: "/",
  },
};

export default function LayoutNuevo({ children }: LayoutProps<"/">) {
  return (
    // Se sirve en oscuro (el tema por defecto del diseno). El script corre
    // antes del primer pintado y aplica el tema guardado por el interruptor;
    // por eso el <html> lleva suppressHydrationWarning.
    <html
      lang="es-MX"
      className={cn("dark h-full antialiased font-sans", humanSans.variable)}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("tema");if(t==="claro")document.documentElement.classList.remove("dark")}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full bg-papel text-tinta">
        {/* El lienzo de 1450px ya no vive aqui sino en cada componente (via
            Container o `max-w-site` explicito), para que LeadForm y Footer
            puedan sangrar su fondo hasta los bordes de la ventana. */}
        <div className="flex min-h-dvh w-full flex-col">
          <Header />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
        <WhatsAppFlotante />
      </body>
    </html>
  );
}

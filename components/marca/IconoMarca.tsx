import Image from "next/image";

import { cn } from "@/lib/utils";

const ICONOS = {
  mano: "hand",
  cara: "face",
} as const;

/**
 * Icono de marca del color de la tinta: negro en tema claro y blanco en
 * oscuro. Se pintan ambos y el CSS esconde uno, asi no hay parpadeo al
 * hidratar. `contraste` lo invierte (para usarlo sobre fondo color tinta).
 */
export function IconoMarca({
  icono,
  className,
  contraste = false,
}: {
  icono: keyof typeof ICONOS;
  className?: string;
  contraste?: boolean;
}) {
  const base = `/icon/human-marketing-${ICONOS[icono]}-icon`;
  const claroSrc = contraste ? `${base}-white.webp` : `${base}-black.webp`;
  const oscuroSrc = contraste ? `${base}-black.webp` : `${base}-white.webp`;
  return (
    <>
      <Image
        src={claroSrc}
        alt=""
        aria-hidden
        width={719}
        height={594}
        className={cn("dark:hidden", className)}
      />
      <Image
        src={oscuroSrc}
        alt=""
        aria-hidden
        width={719}
        height={594}
        className={cn("hidden dark:block", className)}
      />
    </>
  );
}

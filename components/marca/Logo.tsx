import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * Logotipo para fondo oscuro: las franjas (B) a color y la palabra (C)
 * invertida a blanco. Invertir el lockup completo (A) volteaba tambien los
 * colores de las franjas.
 */
export function LogoHuman({
  className,
  priority,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className={cn("flex h-6 items-center gap-[0.35em] lg:h-7", className)}>
      <Image
        src="/logos/Logo_human_marketing_B.webp"
        alt=""
        aria-hidden
        width={581}
        height={423}
        priority={priority}
        className="h-full w-auto"
      />
      <Image
        src="/logos/Logo_human_marketing_C.webp"
        alt="Human Marketing"
        width={4392}
        height={594}
        priority={priority}
        className="h-full w-auto dark:invert"
      />
    </span>
  );
}

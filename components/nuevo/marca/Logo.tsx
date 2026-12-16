import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * Logotipo oficial (franjas + palabra) en una sola pieza. Se pintan las dos
 * versiones y el CSS esconde una segun el tema: palabra negra en claro y
 * blanca en oscuro; las franjas son iguales en ambas.
 */
export function LogoHuman({
  className,
  priority,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className={cn("flex h-6 items-center lg:h-7", className)}>
      <Image
        src="/logos/human-marketing-logo-negro.webp"
        alt="Human Marketing"
        width={2048}
        height={239}
        priority={priority}
        className="h-full w-auto dark:hidden"
      />
      <Image
        src="/logos/human-marketing-logo-blanco.webp"
        alt="Human Marketing"
        width={2048}
        height={239}
        priority={priority}
        className="hidden h-full w-auto dark:block"
      />
    </span>
  );
}

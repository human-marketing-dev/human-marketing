"use client";

import { useEffect, useState } from "react";

const formato = new Intl.DateTimeFormat("es-MX", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Monterrey",
});

/**
 * Hora actual en Monterrey. En el servidor no hay hora "real" del visitante,
 * asi que se pinta "--:--" y se llena al hidratar (sin desajuste de HTML).
 */
export function HoraLocal({ className }: { className?: string }) {
  const [hora, setHora] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setHora(formato.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={className}>
      MTY <span className="opacity-50">GMT-6</span>{" "}
      <time suppressHydrationWarning className="tabular-nums">
        {hora ?? "--:--"}
      </time>
    </span>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";

// El estado vive en la clase `dark` del <html> (la pone el script del layout
// antes de pintar). Se lee con useSyncExternalStore para no duplicarlo.
function suscribir(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => obs.disconnect();
}
const leer = () => document.documentElement.classList.contains("dark");
// En el servidor se asume oscuro, igual que el html que se sirve.
const leerServidor = () => true;

export function InterruptorTema({ className }: { className?: string }) {
  const oscuro = useSyncExternalStore(suscribir, leer, leerServidor);

  const alternar = () => {
    const html = document.documentElement;
    html.classList.add("cambiando-tema");
    const siguiente = !html.classList.contains("dark");
    html.classList.toggle("dark", siguiente);
    try {
      localStorage.setItem("tema", siguiente ? "oscuro" : "claro");
    } catch {}
    window.setTimeout(() => html.classList.remove("cambiando-tema"), 450);
  };

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={oscuro ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      aria-pressed={!oscuro}
      className={cn(
        "relative flex h-9 w-16 shrink-0 items-center rounded-none border border-tinta/20 p-1 transition-colors hover:border-tinta/50",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-7 items-center justify-center rounded-none bg-tinta text-papel transition-transform duration-300",
          oscuro ? "translate-x-0" : "translate-x-7",
        )}
      >
        {oscuro ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
      </span>
    </button>
  );
}

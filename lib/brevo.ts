import { contacto } from "@/lib/site";

/**
 * Envio de leads por la API transaccional de Brevo.
 *
 * Variables de entorno (solo servidor, nunca en el repo):
 * - BREVO_API_KEY        obligatoria. Brevo > SMTP & API > API Keys.
 * - LEADS_DESTINO        opcional. Por defecto el correo de `contacto`.
 * - LEADS_REMITENTE      opcional. Remitente verificado en Brevo.
 * - BREVO_LISTA_LEADS    opcional. Id numerico de una lista de contactos; si
 *                        existe, cada lead tambien se guarda ahi.
 */

const API = "https://api.brevo.com/v3";

export type Lead = {
  nombre: string;
  compania?: string;
  correo: string;
  telefono?: string;
  mensaje: string;
};

function escapar(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function llamar(apiKey: string, ruta: string, body: unknown) {
  const res = await fetch(`${API}${ruta}`, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(`Brevo ${ruta} respondio ${res.status}: ${detalle}`);
  }
}

function correoDelLead(lead: Lead) {
  const filas: [string, string | undefined][] = [
    ["Nombre", lead.nombre],
    ["Compañía", lead.compania],
    ["Correo", lead.correo],
    ["Teléfono", lead.telefono],
  ];

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#111;line-height:1.5">
<h2 style="margin:0 0 16px">Nuevo lead desde el sitio web</h2>
<table cellpadding="6" style="border-collapse:collapse">
${filas
  .filter(([, v]) => v)
  .map(
    ([k, v]) =>
      `<tr><td style="color:#666;vertical-align:top">${k}</td><td><strong>${escapar(v!)}</strong></td></tr>`,
  )
  .join("\n")}
</table>
<p style="color:#666;margin:20px 0 4px">Mensaje</p>
<p style="white-space:pre-wrap;margin:0">${escapar(lead.mensaje)}</p>
<p style="color:#999;font-size:12px;margin-top:24px">Responde a este correo para contestarle directo a ${escapar(lead.nombre)}.</p>
</body></html>`;

  const texto = [
    "Nuevo lead desde el sitio web",
    "",
    ...filas.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    "",
    "Mensaje:",
    lead.mensaje,
  ].join("\n");

  return { html, texto };
}

/** Manda el lead por correo. Lanza si Brevo no lo acepta. */
export async function enviarLead(lead: Lead) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("Falta BREVO_API_KEY en el entorno.");

  const destino = process.env.LEADS_DESTINO || contacto.correo;
  const remitente = process.env.LEADS_REMITENTE || "cuentas@humanmarketing.mx";
  const { html, texto } = correoDelLead(lead);
  const asunto = lead.compania
    ? `Nuevo lead: ${lead.nombre} (${lead.compania})`
    : `Nuevo lead: ${lead.nombre}`;

  await llamar(apiKey, "/smtp/email", {
    sender: { name: "Sitio Human Marketing", email: remitente },
    to: [{ email: destino, name: "Human Marketing" }],
    replyTo: { email: lead.correo, name: lead.nombre },
    subject: asunto,
    htmlContent: html,
    textContent: texto,
    tags: ["lead-sitio"],
  });

  // Guardar el contacto es extra: si falla, el lead ya llego por correo.
  const lista = Number(process.env.BREVO_LISTA_LEADS);
  if (Number.isInteger(lista) && lista > 0) {
    try {
      await llamar(apiKey, "/contacts", {
        email: lead.correo,
        attributes: { FIRSTNAME: lead.nombre },
        listIds: [lista],
        updateEnabled: true,
      });
    } catch (err) {
      console.error("[lead] no se guardo el contacto en Brevo", err);
    }
  }
}

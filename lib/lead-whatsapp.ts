import type { InboundLeadPayload } from "@/apis/sales";

const DETAILS_LIMIT = 600;

// The chat a visitor sends right after a lead form succeeds: it repeats what they submitted so sales can simply reply.
export function leadWhatsAppText(payload: InboundLeadPayload, details?: string | null) {
  const { contact } = payload;
  const field = (label: string, value?: string | null) => (value?.trim() ? `${label}: ${value.trim()}` : null);
  const extra = details ? Array.from(details.trim()).slice(0, DETAILS_LIMIT).join("") || null : null;
  return [
    "Halo Ailene! Saya baru mengisi formulir konsultasi di website dan ingin lanjut lewat WhatsApp.",
    "",
    field("Nama", contact.full_name),
    field("Perusahaan", payload.company_name),
    field("Jabatan", contact.job_title),
    field("Email", contact.email),
    field("WhatsApp", contact.phone),
    extra,
  ].filter((line) => line !== null).join("\n");
}

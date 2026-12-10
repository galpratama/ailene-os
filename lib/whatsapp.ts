export function whatsappTime(value: string | null, date = false) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta", ...(date ? { day: "numeric", month: "short" } : {}), hour: "2-digit", minute: "2-digit",
  }).format(new Date(value));
}

export function whatsappResponseTime(seconds: number | null) {
  if (seconds === null) return "—";
  if (seconds < 60) return `${Math.round(seconds)} dtk`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} mnt`;
  if (seconds >= 86400) return `${(seconds / 86400).toLocaleString("id-ID", { maximumFractionDigits: 1 })} hari`;
  return `${(seconds / 3600).toFixed(1)} jam`;
}

export function whatsappDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
}

export function whatsappMediaUrl(value?: string) {
  if (!value) return undefined;
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : undefined; } catch { return undefined; }
}

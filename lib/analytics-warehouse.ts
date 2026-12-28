export function integer(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function compact(value: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

// Warehouse rates are decimal ratios: 0.25 means 25%.
export function rate(value: number | null | undefined, digits = 1) {
  return value === null || value === undefined ? "—" : `${(value * 100).toFixed(digits)}%`;
}

export function decimal(value: number | null | undefined, digits = 1) {
  return value === null || value === undefined ? "—" : value.toFixed(digits);
}

export function dateLabel(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function dateLongLabel(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function timestampLabel(value: string | null | undefined) {
  if (!value) return "—";
  const formatted = new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" });
  return `${formatted.replace(",", " ·")} WIB`;
}

export function jakartaToday() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function rankingLabel(value: string | null) {
  if (!value) return "No rating";
  if (value === "ABOVE_AVERAGE") return "Above average";
  if (value === "AVERAGE") return "Average";
  const match = value.match(/BELOW_AVERAGE_(\d+)/);
  return match ? `Bottom ${match[1]}%` : value.replaceAll("_", " ").toLowerCase();
}

export function rankingTone(value: string | null): "hijau" | "kuning" | "merah" | "gray" {
  if (!value) return "gray";
  if (value === "ABOVE_AVERAGE") return "hijau";
  if (value === "AVERAGE") return "kuning";
  return value.startsWith("BELOW") ? "merah" : "gray";
}

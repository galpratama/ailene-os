"use client";

import type { WhatsAppHeatmapCell } from "@/apis/whatsapp";
import ChartHoverOS from "@/components/elements/ChartHoverOS";

const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export default function WhatsAppHeatmapOS({ data }: { data: WhatsAppHeatmapCell[] }) {
  const max = Math.max(1, ...data.map((cell) => cell.inbound_message_count));
  const cells = new Map(data.map((cell) => [`${cell.day_of_week}-${cell.hour}`, cell]));
  return <div className="overflow-x-auto pb-1"><div className="min-w-136">
    <div className="mb-2 ml-10 grid grid-cols-24 gap-1 text-[10px] tabular-nums text-gray-500 dark:text-zinc-400">{Array.from({ length: 24 }, (_, hour) => <span key={hour}>{hour % 3 === 0 ? String(hour).padStart(2, "0") : ""}</span>)}</div>
    <div className="space-y-1">{days.map((day, index) => <div key={day} className="flex items-center gap-2">
      <span className="w-8 shrink-0 text-xs text-gray-500 dark:text-zinc-400">{day}</span><div className="grid flex-1 grid-cols-24 gap-1">
        {Array.from({ length: 24 }, (_, hour) => {
          const cell = cells.get(`${index + 1}-${hour}`); const incoming = cell?.inbound_message_count ?? 0; const time = `${String(hour).padStart(2, "0")}.00`;
          return <ChartHoverOS key={hour} title={`${day}, ${time} WIB`} label={`${day} ${time}: ${incoming} pesan masuk`} rows={[{ label: "Pesan masuk", value: incoming.toLocaleString("id-ID"), color: "var(--viz-1)" }, { label: "Pesan keluar", value: (cell?.outbound_message_count ?? 0).toLocaleString("id-ID"), color: "var(--viz-2)" }]} className="h-5 rounded-sm bg-gray-100 dark:bg-zinc-800" style={incoming ? { backgroundColor: `color-mix(in srgb, var(--viz-1) ${20 + incoming / max * 80}%, var(--card-bg))` } : undefined} />;
        })}
      </div></div>)}</div>
    <p className="mt-4 text-xs text-gray-500 dark:text-zinc-400">Semakin pekat, semakin banyak pesan masuk. Jam dalam WIB.</p>
  </div></div>;
}

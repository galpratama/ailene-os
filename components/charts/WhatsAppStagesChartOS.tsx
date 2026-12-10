"use client";

import type { WhatsAppStageCount } from "@/apis/whatsapp";
import ChartHoverOS from "@/components/elements/ChartHoverOS";

export default function WhatsAppStagesChartOS({ data }: { data: WhatsAppStageCount[] }) {
  const total = data.reduce((sum, row) => sum + row.conversation_count, 0);
  const max = Math.max(1, ...data.map((row) => row.conversation_count));
  return <div className="space-y-4">{data.map((row, index) => <ChartHoverOS key={row.stage_id ?? "other"} title={row.stage_name} label={`${row.stage_name}: ${row.conversation_count} percakapan`} rows={[{ label: "Percakapan", value: row.conversation_count.toLocaleString("id-ID") }, { label: "AI", value: row.mode_ai_count.toLocaleString("id-ID") }, { label: "Manual", value: row.mode_human_count.toLocaleString("id-ID") }]}>
    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs"><span className="min-w-0 break-words text-gray-700 dark:text-zinc-300">{row.stage_name}</span><span className="shrink-0 tabular-nums text-gray-500 dark:text-zinc-400"><span className="font-heading text-sm font-semibold text-gray-900 dark:text-zinc-100">{row.conversation_count.toLocaleString("id-ID")}</span> · {total ? Math.round(row.conversation_count / total * 100) : 0}%</span></div>
    <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800"><div className="h-full rounded-full" style={{ width: `${row.conversation_count / max * 100}%`, backgroundColor: row.stage_id && index < 6 ? `var(--viz-${index + 1})` : "var(--viz-other)" }} /></div>
  </ChartHoverOS>)}</div>;
}

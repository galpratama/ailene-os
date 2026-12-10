"use client";

import type { WhatsAppDaily } from "@/apis/whatsapp";
import { ChartTooltipCard } from "@/components/elements/ChartHoverOS";
import { dateLabel, dateLongLabel } from "@/lib/analytics-warehouse";
import { whatsappResponseTime } from "@/lib/whatsapp";
import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function WhatsAppTrendChartOS({ data, kind }: { data: WhatsAppDaily[]; kind: "volume" | "response" }) {
  const response = kind === "response";
  const metrics = response
    ? [{ key: "median_response_seconds", label: "Median", color: "var(--viz-1)" }, { key: "p90_response_seconds", label: "P90", color: "var(--viz-2)" }]
    : [{ key: "new_conversation_count", label: "Baru", color: "var(--viz-1)" }, { key: "returning_conversation_count", label: "Kembali", color: "var(--viz-2)" }];
  const format = response ? whatsappResponseTime : (value: number) => value.toLocaleString("id-ID");
  return <div>
    <div className="mb-5 flex flex-wrap gap-4 text-xs text-gray-500 dark:text-zinc-400">
      {metrics.map((metric) => <span key={metric.key} className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: metric.color }} />{metric.label}</span>)}
      {response && <span>Target ≤ 15 menit</span>}
    </div>
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} syncId="whatsapp-daily" syncMethod="value" margin={{ top: 8, right: 10, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="var(--line-soft)" />
          <XAxis dataKey="date" axisLine={false} tickLine={false} minTickGap={36} tick={{ fill: "var(--sb-text)", fontSize: 11 }} tickFormatter={dateLabel} />
          <YAxis axisLine={false} tickLine={false} width={58} allowDecimals={response} tick={{ fill: "var(--sb-text)", fontSize: 11 }} tickFormatter={(value: number) => format(value)} />
          <Tooltip cursor={{ stroke: "var(--viz-other)", strokeDasharray: "3 3" }} content={({ active, label, payload }) => {
            if (!active || !payload?.length) return null;
            const point = payload[0].payload as WhatsAppDaily;
            return <ChartTooltipCard title={dateLongLabel(String(label))} rows={metrics.map((metric) => ({ label: metric.label, color: metric.color, value: point[metric.key as keyof WhatsAppDaily] == null ? "—" : format(Number(point[metric.key as keyof WhatsAppDaily])) }))} />;
          }} />
          {response && <ReferenceLine y={900} stroke="var(--viz-other)" strokeDasharray="4 4" ifOverflow="extendDomain" />}
          {metrics.map((metric) => response
            ? <Line key={metric.key} dataKey={metric.key} name={metric.label} stroke={metric.color} strokeWidth={2} dot={false} connectNulls={false} isAnimationActive={false} activeDot={{ r: 3 }} />
            : <Bar key={metric.key} dataKey={metric.key} name={metric.label} fill={metric.color} stackId="volume" maxBarSize={28} isAnimationActive={false} />)}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  </div>;
}

"use client";

import { ChartTooltipCard } from "@/components/elements/ChartHoverOS";
import { monthName } from "@/lib/revenue";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type CumulativePoint = { month: string; partial: boolean; value: number | null };

// A running total per calendar month, one measure per plot.
export default function RevenueCumulativeOS({ label, points, format, color }: { label: string; points: CumulativePoint[]; format: (value: number | null) => string; color: string }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <p className="text-xs font-medium text-gray-600 dark:text-zinc-300">{label}</p>
        <p className="text-xs font-semibold text-gray-900 dark:text-zinc-100">{format(points.at(-1)?.value ?? null)}</p>
      </div>
      <div className="h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} syncId="gtm-cumulative" margin={{ top: 6, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--line-soft)" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--sb-text)", fontSize: 11 }} tickFormatter={monthName} />
            <YAxis width={56} axisLine={false} tickLine={false} tickCount={3} allowDecimals={false} tick={{ fill: "var(--sb-text)", fontSize: 11 }} tickFormatter={format} />
            <Tooltip
              cursor={{ stroke: "var(--viz-other)", strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as CumulativePoint;
                return <ChartTooltipCard title={`Through ${monthName(point.month)} ${point.month.slice(0, 4)}${point.partial ? " (month still running)" : ""}`} rows={[{ label, value: format(point.value), color }]} />;
              }}
            />
            <Area type="linear" dataKey="value" stroke={color} strokeWidth={2} fill={color} fillOpacity={0.1} isAnimationActive={false} activeDot={{ r: 4, stroke: "var(--card-bg)", strokeWidth: 2, fill: color }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

"use client";

import { ChartTooltipCard } from "@/components/elements/ChartHoverOS";
import { monthName } from "@/lib/revenue";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type MonthStackRow = { month: string; partial: boolean; values: Record<string, number> };
export type MonthStackSeries = { key: string; label: string; color: string };

// Stacked calendar months; a month that is still running is drawn lighter and named as partial.
export default function RevenueMonthStackOS({ label, headline, rows, series, format, height = 220 }: { label: string; headline?: string; rows: MonthStackRow[]; series: MonthStackSeries[]; format: (value: number) => string; height?: number }) {
  const total = (row: MonthStackRow) => series.reduce((sum, entry) => sum + (row.values[entry.key] ?? 0), 0);
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="text-xs font-medium text-gray-600 dark:text-zinc-300">{label}</p>
        {headline && <p className="text-xs font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{headline}</p>}
      </div>
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap="28%" accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--line-soft)" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--sb-text)", fontSize: 11 }} tickFormatter={monthName} />
            <YAxis width={56} axisLine={false} tickLine={false} allowDecimals={false} tick={{ fill: "var(--sb-text)", fontSize: 11 }} tickFormatter={format} />
            <Tooltip
              cursor={{ fill: "var(--viz-other)", fillOpacity: 0.12 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0].payload as MonthStackRow;
                const shown = series.filter((entry) => (row.values[entry.key] ?? 0) > 0);
                return (
                  <ChartTooltipCard
                    title={`${monthName(row.month)} ${row.month.slice(0, 4)}${row.partial ? " (month still running)" : ""}`}
                    rows={shown.length ? shown.map((entry) => ({ label: entry.label, value: format(row.values[entry.key]), color: entry.color })) : [{ label, value: format(0) }]}
                    note={shown.length > 1 ? `${format(total(row))} in total` : undefined}
                  />
                );
              }}
            />
            {series.map((entry) => (
              <Bar key={entry.key} dataKey={(row: MonthStackRow) => row.values[entry.key] ?? 0} name={entry.label} stackId="month" fill={entry.color} stroke="var(--card-bg)" strokeWidth={1} maxBarSize={36} isAnimationActive={false}>
                {rows.map((row) => (
                  <Cell key={row.month} fillOpacity={row.partial ? 0.5 : 1} />
                ))}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
        {series.map((entry) => (
          <li key={entry.key} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-zinc-300">
            <span aria-hidden="true" className="size-2 rounded-xs" style={{ backgroundColor: entry.color }} />
            {entry.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

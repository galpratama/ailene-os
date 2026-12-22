"use client";

import ChartHoverOS from "@/components/elements/ChartHoverOS";
import { monthName, vizInk } from "@/lib/revenue";

export type MonthStackRow = { month: string; partial: boolean; values: Record<string, number>; notes?: string[] };
export type MonthStackSeries = { key: string; label: string; color: string };

const LABEL_MIN_HEIGHT = 20;

// Stacked calendar months, first series at the baseline; a running month is lighter, and pendingMonth keeps a dashed slot for figures the API lacks.
export default function RevenueMonthStackOS({
  label,
  rows,
  series,
  format,
  pendingMonth,
  height = 240,
}: {
  label: string;
  rows: MonthStackRow[];
  series: MonthStackSeries[];
  format: (value: number) => string;
  pendingMonth?: { month: string; label: string };
  height?: number;
}) {
  const totalOf = (row: MonthStackRow) => series.reduce((sum, entry) => sum + (row.values[entry.key] ?? 0), 0);
  const max = Math.max(...rows.map(totalOf), 1);

  return (
    <figure className="min-w-0">
      <figcaption className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{label}</figcaption>
      <ul className="mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1">
        {series.map((entry) => (
          <li key={entry.key} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-zinc-300">
            <span aria-hidden="true" className="size-2.5 rounded-xs" style={{ backgroundColor: entry.color }} />
            {entry.label}
          </li>
        ))}
      </ul>
      <div className="overflow-x-auto">
        <div className="flex min-w-max">
          {rows.map((row) => {
            const total = totalOf(row);
            const name = `${monthName(row.month)} ${row.month.slice(0, 4)}${row.partial ? " (month still running)" : ""}`;
            return (
              <div key={row.month} className="flex min-w-20 flex-1 flex-col">
                <div className="flex flex-col justify-end border-b border-line px-2" style={{ height: height + 28 }}>
                  <p className="mb-1 text-center text-xs font-medium tabular-nums text-gray-900 dark:text-zinc-100">{format(total)}</p>
                  <div className="mx-auto flex w-full max-w-36 flex-col-reverse gap-0.5">
                    {series.map((entry) => {
                      const value = row.values[entry.key] ?? 0;
                      if (value <= 0) return null;
                      const size = Math.max((value / max) * height, 2);
                      return (
                        <ChartHoverOS
                          key={entry.key}
                          label={`${name}, ${entry.label}: ${format(value)} of ${format(total)}`}
                          title={name}
                          rows={[
                            { label: entry.label, value: format(value), color: entry.color },
                            { label: "month total", value: format(total) },
                          ]}
                          className="flex shrink-0 items-center justify-center text-xs font-semibold tabular-nums transition-opacity hover:opacity-85"
                          style={{ height: size, backgroundColor: row.partial ? `color-mix(in srgb, ${entry.color} 55%, var(--card-bg))` : entry.color }}
                        >
                          {size >= LABEL_MIN_HEIGHT && <span className={row.partial ? "text-gray-900 dark:text-white" : vizInk(entry.color)}>{format(value)}</span>}
                        </ChartHoverOS>
                      );
                    })}
                  </div>
                </div>
                <div className="pt-2 text-center text-xs tabular-nums text-gray-500 dark:text-zinc-400">
                  <p className="font-medium text-gray-900 dark:text-zinc-100">
                    {monthName(row.month)} {row.month.slice(2, 4)}
                    {row.partial && "*"}
                  </p>
                  {row.notes?.map((note, index) => (
                    <p key={index} className={index === 0 ? "font-medium text-gray-700 dark:text-zinc-300" : ""}>
                      {note}
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
          {pendingMonth && (
            <div className="flex min-w-20 flex-1 flex-col">
              <div className="flex flex-col justify-end border-b border-line px-2" style={{ height: height + 28 }}>
                <div className="mx-auto flex h-16 w-full max-w-36 items-center justify-center border border-b-0 border-dashed border-gray-400 text-xs text-gray-500 dark:border-zinc-500 dark:text-zinc-400">—</div>
              </div>
              <p className="pt-2 text-center text-xs font-medium text-gray-900 dark:text-zinc-100">
                {monthName(pendingMonth.month)} {pendingMonth.month.slice(2, 4)} ({pendingMonth.label})
              </p>
            </div>
          )}
        </div>
      </div>
      {rows.some((row) => row.partial) && <p className="mt-2 text-xs text-gray-500 dark:text-zinc-400">* Month still running.</p>}
    </figure>
  );
}

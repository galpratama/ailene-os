"use client";

import type { GtmMediaKind, GtmPaidMetrics, RevenueGtmMonthly, RevenueGtmPaid } from "@/apis/revenue";
import RevenueMonthStackOS, { type MonthStackSeries } from "@/components/charts/RevenueMonthStackOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import RevenueStatRowOS from "@/components/elements/RevenueStatRowOS";
import Label from "@/components/labels/Label";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGtmMonthly, getRevenueGtmPaid } from "@/lib/actions";
import { count, gtmMediaKindColors, gtmMediaKindLabels, jakartaToday, money, monthName, nextMonth, percent } from "@/lib/revenue";

type BudgetRow = { key: GtmMediaKind | "total"; label: string; year: GtmPaidMetrics; tracked: GtmPaidMetrics };

const kindOrder: GtmMediaKind[] = ["meta_form", "meta_traffic", "google"];

const spendSeries: MonthStackSeries[] = kindOrder.map((kind) => ({ key: kind, label: gtmMediaKindLabels[kind], color: gtmMediaKindColors[kind] }));

function ratioOf(part: number | null, whole: number | null) {
  return part === null || !whole ? null : part / whole;
}

function names(rows: BudgetRow[]) {
  return rows.map((row) => row.label).join(" and ");
}

// The year's media budget: what was spent per month and campaign type, and what each type returned.
export default function RevenueGtmBudgetOS({ period, enabled }: RevenueTabProps) {
  const year = period.end_date.slice(0, 4);
  const monthly = useRevenue<RevenueGtmMonthly>("gtm/monthly", period, () => getRevenueGtmMonthly(period), enabled);
  const months = monthly.data?.months ?? [];
  const yearPeriod = { start_date: `${year}-01-01`, end_date: period.end_date };
  // Results only count from the first month whose leads carry a paid channel; earlier spend would look like it returned nothing.
  const trackedMonth = months.find((row) => row.meta_leads + row.google_leads > 0)?.month;
  const trackedPeriod = { start_date: trackedMonth ? `${trackedMonth}-01` : yearPeriod.start_date, end_date: period.end_date };
  const yearPaid = useRevenue<RevenueGtmPaid>("gtm/paid", yearPeriod, () => getRevenueGtmPaid(yearPeriod), enabled);
  const trackedPaid = useRevenue<RevenueGtmPaid>("gtm/paid", trackedPeriod, () => getRevenueGtmPaid(trackedPeriod), enabled && !!monthly.data);
  const queries = [monthly, yearPaid, trackedPaid];

  const total = monthly.data?.year_to_date;
  const rows: BudgetRow[] = [];
  if (yearPaid.data && trackedPaid.data) {
    for (const kind of kindOrder) {
      const yearKind = yearPaid.data.kinds.find((row) => row.kind === kind);
      const trackedKind = trackedPaid.data.kinds.find((row) => row.kind === kind);
      if (yearKind && trackedKind) rows.push({ key: kind, label: gtmMediaKindLabels[kind], year: yearKind, tracked: trackedKind });
    }
  }
  const totalRow: BudgetRow | null = yearPaid.data && trackedPaid.data ? { key: "total", label: "Total media", year: yearPaid.data.totals, tracked: trackedPaid.data.totals } : null;
  const spendKnown = !!total && total.spend_idr !== null;
  const spending = rows.filter((row) => (row.year.spend_idr ?? 0) > 0);
  const producing = spending.filter((row) => row.tracked.sqls > 0);
  const idle = spending.filter((row) => row.tracked.sqls === 0);
  const idleSpend = idle.reduce((sum, row) => sum + (row.year.spend_idr ?? 0), 0);
  const shareOf = (group: BudgetRow[]) => percent(group.reduce((sum, row) => sum + (row.year.spend_share ?? 0), 0));
  const best = [...producing].sort((a, b) => b.tracked.sqls - a.tracked.sqls)[0];
  const metaSpend = !total || total.meta_form_spend_idr === null || total.meta_traffic_spend_idr === null ? null : total.meta_form_spend_idr + total.meta_traffic_spend_idr;
  const lastMonth = months.at(-1);
  const firstAdMonth = monthly.data?.first_ad_month;
  const spendMonths = firstAdMonth ? months.filter((row) => row.month >= firstAdMonth) : months;
  const unmatched = totalRow ? totalRow.tracked.leads - rows.reduce((sum, row) => sum + row.tracked.leads, 0) : 0;
  const isCurrent = period.end_date.slice(0, 7) === jakartaToday().slice(0, 7);
  const gaps = new Map(queries.flatMap((query) => query.data?.data_gaps ?? []).map((gap) => [gap.code, gap.message]));

  return (
    <RevenueCardOS
      title={`Media budget, ${year} to date`}
      description="Melihat ke mana budget iklan tahun ini dipakai dan jenis campaign mana yang menghasilkan SQL. Selalu dihitung dari 1 Januari sampai tanggal akhir yang dipilih."
      source="both"
      isLoading={queries.some((query) => query.isLoading)}
      error={queries.find((query) => query.error)?.error}
      onRetry={() => queries.forEach((query) => void query.refetch())}
      isEmpty={!!total && total.spend_idr === 0}
      emptyMessage={`No ad spend in ${year} up to the selected end date.`}
      partialNote={isCurrent && spendKnown ? "Next month's budget plan is not stored in the API yet, so its column is empty." : undefined}
    >
      {total && totalRow && (
        <div className="flex flex-col gap-6">
          {spendKnown && producing.length > 0 && (
            <p className="max-w-prose text-base font-medium text-gray-900 dark:text-zinc-100">
              {idle.length > 0
                ? `${shareOf(producing)} of the budget (${names(producing)}) brought every SQL matched to a campaign type. The other ${shareOf(idle)} (${names(idle)}) has not brought one yet.`
                : `Every campaign type has brought at least one SQL; ${best.label} brought the most, ${count(best.tracked.sqls)} of ${count(totalRow.tracked.sqls)}.`}
            </p>
          )}
          <RevenueStatRowOS
            stats={[
              { label: "Media spend", value: money(total.spend_idr), detail: firstAdMonth ? `since ${monthName(firstAdMonth)} ${year}` : `in ${year}` },
              { label: "Meta Ads", value: money(metaSpend), detail: `${percent(ratioOf(metaSpend, total.spend_idr))} of total` },
              { label: "Google Search", value: money(total.google_spend_idr), detail: `${percent(ratioOf(total.google_spend_idr, total.spend_idr))} of total` },
              { label: "Spend without SQL", value: spendKnown ? money(idleSpend) : "—", detail: idle.length > 0 ? names(idle) : "every type has SQL", warn: spendKnown && idleSpend > 0 },
              { label: "Average per month", value: money(monthly.data?.since_ads.spend_idr), detail: "whole months only" },
              { label: lastMonth?.partial ? "Running month" : "Latest month", value: money(lastMonth?.spend_idr), detail: lastMonth ? `${monthName(lastMonth.month)} ${year}` : "—" },
            ]}
          />

          {spendKnown && (
            <RevenueMonthStackOS
              label="Media spend per month by campaign type"
              rows={spendMonths.map((row) => ({
                month: row.month,
                partial: row.partial,
                values: { meta_form: row.meta_form_spend_idr ?? 0, meta_traffic: row.meta_traffic_spend_idr ?? 0, google: row.google_spend_idr ?? 0 },
              }))}
              series={spendSeries}
              format={money}
              pendingMonth={isCurrent ? { month: nextMonth(period.end_date), label: "plan" } : undefined}
            />
          )}

          <div>
            <h4 className="mb-2 text-sm font-semibold text-gray-900 dark:text-zinc-100">Budget and results by campaign type</h4>
            <div className="overflow-x-auto">
              <table className="w-full min-w-max text-sm tabular-nums">
                <thead>
                  <tr className="border-b-2 border-gray-900 text-xs font-semibold text-gray-500 dark:border-zinc-100 dark:text-zinc-400">
                    <th scope="col" className="px-2 py-2 text-left">Campaign type</th>
                    {["Spend YTD", "% of budget", ...(trackedMonth ? [`Spend since 1 ${monthName(trackedMonth)}`] : []), "Impr.", "Clicks", "Leads", "SQL", "Cost per lead", "Cost per SQL"].map((heading) => (
                      <th key={heading} scope="col" className="px-2 py-2 text-right">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...rows, totalRow].map((row) => {
                    const isTotal = row.key === "total";
                    const cell = "px-2 py-2.5 text-right";
                    return (
                      <tr
                        key={row.key}
                        className={isTotal ? "border-t-2 border-gray-900 font-semibold text-gray-900 dark:border-zinc-100 dark:text-zinc-100" : `border-b border-line-soft text-gray-700 dark:text-zinc-300 ${row.key === best?.key ? "bg-gray-100 dark:bg-zinc-800" : ""}`}
                      >
                        <th scope="row" className={`px-2 py-2.5 text-left ${isTotal ? "font-semibold" : "font-medium"}`}>
                          <span className="flex items-center gap-2">
                            {row.key !== "total" && <span aria-hidden="true" className="size-2 shrink-0 rounded-xs" style={{ backgroundColor: gtmMediaKindColors[row.key] }} />}
                            {row.label}
                          </span>
                        </th>
                        <td className={cell}>{money(row.year.spend_idr)}</td>
                        <td className={cell}>
                          <span className="flex items-center justify-end gap-2">
                            <span aria-hidden="true" className="flex w-12 justify-end">
                              <span className="h-3" style={{ width: `${(row.year.spend_share ?? 0) * 100}%`, backgroundColor: row.key === "total" ? "var(--viz-other)" : gtmMediaKindColors[row.key] }} />
                            </span>
                            <span className="w-10">{percent(row.year.spend_share)}</span>
                          </span>
                        </td>
                        {trackedMonth && <td className={cell}>{money(row.tracked.spend_idr)}</td>}
                        <td className={cell}>{count(row.year.impressions)}</td>
                        <td className={cell}>{count(row.year.clicks)}</td>
                        <td className={cell}>{count(row.tracked.leads)}</td>
                        <td className={cell}>{count(row.tracked.sqls)}</td>
                        <td className={cell}>{money(row.tracked.cost_per_lead_idr)}</td>
                        <td className={cell}>{row.tracked.sqls === 0 && (row.tracked.spend_idr ?? 0) > 0 ? <Label variant="kuning">No SQL yet</Label> : money(row.tracked.cost_per_sql_idr)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-prose text-xs leading-relaxed text-gray-500 dark:text-zinc-400">
              Spend, impressions, and clicks run from 1 January; Meta clicks are link clicks only.{" "}
              {trackedMonth ? `Leads, SQL, and their costs run from 1 ${monthName(trackedMonth)}, the first month with leads tagged to a paid channel.` : "No lead has been tagged to a paid channel yet."}
              {unmatched > 0 && ` The total includes ${count(unmatched)} paid ${unmatched === 1 ? "lead" : "leads"} without a known campaign.`}
            </p>
          </div>
          <RevenueNotesOS notes={[...gaps].map(([key, text]) => ({ key, text }))} />
        </div>
      )}
    </RevenueCardOS>
  );
}

"use client";

import type { GtmMonth, GtmMonthlyAverage, RevenueGtmMonthly } from "@/apis/revenue";
import RevenueMonthStackOS, { type MonthStackSeries } from "@/components/charts/RevenueMonthStackOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGtmMonthly } from "@/lib/actions";
import { decimal } from "@/lib/analytics-warehouse";
import { count, gtmMediaKindColors, gtmMediaKindLabels, money, monthName, percent, shortDate } from "@/lib/revenue";

type MonthRow = GtmMonth & { total_leads: number; total_sqls: number; total_spend: number | null };

const spendSeries: MonthStackSeries[] = [
  { key: "meta_form", label: gtmMediaKindLabels.meta_form, color: gtmMediaKindColors.meta_form },
  { key: "meta_traffic", label: gtmMediaKindLabels.meta_traffic, color: gtmMediaKindColors.meta_traffic },
  { key: "google", label: gtmMediaKindLabels.google, color: gtmMediaKindColors.google },
];

const leadSeries: MonthStackSeries[] = [
  { key: "meta", label: "Meta Ads", color: gtmMediaKindColors.meta_form },
  { key: "google", label: "Google Ads", color: gtmMediaKindColors.google },
  { key: "inbound", label: "Other inbound", color: "var(--viz-4)" },
  { key: "outbound", label: "Outbound", color: "var(--viz-5)" },
  { key: "unattributed", label: "Source unknown", color: "var(--viz-other)" },
];

const monthColumns: AnalyticsColumn<MonthRow>[] = [
  { key: "month", label: "Month", value: (row) => row.month, render: (row) => `${monthName(row.month)}${row.partial ? " (running)" : ""}` },
  { key: "spend", label: "Ad spend", value: (row) => row.spend_idr, render: (row) => money(row.spend_idr), align: "right" },
  { key: "leads", label: "Leads", value: (row) => row.leads, render: (row) => count(row.leads), align: "right" },
  { key: "sqls", label: "SQL", value: (row) => row.sqls, render: (row) => count(row.sqls), align: "right" },
  { key: "rate", label: "SQL rate", value: (row) => row.sql_rate, render: (row) => percent(row.sql_rate, 1), align: "right" },
  { key: "meetings", label: "Meetings", value: (row) => row.meetings, render: (row) => count(row.meetings), align: "right" },
  { key: "proposals", label: "Proposals", value: (row) => row.proposals, render: (row) => count(row.proposals), align: "right" },
  { key: "won", label: "Won", value: (row) => row.won, render: (row) => count(row.won), align: "right" },
  { key: "won_value", label: "Won value", value: (row) => row.won_value, render: (row) => money(row.won_value), align: "right" },
  { key: "open_value", label: "Open proposals", value: (row) => row.open_proposal_value, render: (row) => money(row.open_proposal_value), align: "right" },
  { key: "meta_cpl", label: "Meta cost per lead", value: (row) => row.meta_cost_per_lead_idr, render: (row) => money(row.meta_cost_per_lead_idr), align: "right" },
  { key: "google_cpl", label: "Google cost per lead", value: (row) => row.google_cost_per_lead_idr, render: (row) => money(row.google_cost_per_lead_idr), align: "right" },
  { key: "total_leads", label: "Leads to date", value: (row) => row.total_leads, render: (row) => count(row.total_leads), align: "right" },
  { key: "total_sqls", label: "SQL to date", value: (row) => row.total_sqls, render: (row) => count(row.total_sqls), align: "right" },
  { key: "total_spend", label: "Spend to date", value: (row) => row.total_spend, render: (row) => money(row.total_spend), align: "right" },
];

function runningMonths(months: GtmMonth[]): MonthRow[] {
  const rows: MonthRow[] = [];
  for (const month of months) {
    const last = rows.at(-1);
    const spendBefore = last ? last.total_spend : 0;
    rows.push({
      ...month,
      total_leads: (last?.total_leads ?? 0) + month.leads,
      total_sqls: (last?.total_sqls ?? 0) + month.sqls,
      total_spend: spendBefore === null || month.spend_idr === null ? null : spendBefore + month.spend_idr,
    });
  }
  return rows;
}

function averageRow(label: string, average: GtmMonthlyAverage) {
  return { label, months: average.months, values: [decimal(average.leads), decimal(average.sqls), money(average.spend_idr)] };
}

// The whole year month by month, so the selected period can be read against what came before the ads.
export default function RevenueGtmMonthlyOS({ period, enabled }: RevenueTabProps) {
  const query = useRevenue<RevenueGtmMonthly>("gtm/monthly", period, () => getRevenueGtmMonthly(period), enabled);
  const data = query.data;
  const total = data?.year_to_date;
  const rows = runningMonths(data?.months ?? []);
  const averages = data ? [averageRow("Before ads", data.before_ads), averageRow("Since ads", data.since_ads)] : [];
  const year = period.end_date.slice(0, 4);

  return (
    <RevenueCardOS
      title={`Month by month, ${year}`}
      description="Melihat apakah lead dan SQL naik setelah iklan berjalan. Selalu dihitung dari 1 Januari sampai tanggal akhir yang dipilih, dan tiap lead masuk ke bulan saat lead itu dibuat."
      source="both"
      isLoading={query.isLoading}
      error={query.error}
      onRetry={() => query.refetch()}
      isEmpty={rows.length === 0}
      emptyMessage={`No leads or ad spend in ${year} up to the selected end date.`}
    >
      {data && total && (
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {[
              ["Leads", count(total.leads), `to ${shortDate(data.end_date)}`],
              ["SQL", count(total.sqls), `${percent(total.sql_rate, 1)} of leads`],
              ["Meetings", count(total.meetings), "booked"],
              ["Open proposals", money(total.open_proposal_value), `${count(total.proposals)} leads reached proposal`],
              ["Won", money(total.won_value), `${count(total.won)} ${total.won === 1 ? "deal" : "deals"}`],
              ["Ad spend", money(total.spend_idr), total.spend_idr === null ? "could not be loaded" : data.first_ad_month ? `ads since ${monthName(data.first_ad_month)}` : "no ads yet"],
            ].map(([label, value, detail]) => (
              <div key={label} className="min-w-0 rounded-lg border border-line-soft px-3 py-2.5">
                <dt className="text-xs text-gray-500 dark:text-zinc-400">{label}</dt>
                <dd className="font-heading text-lg font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{value}</dd>
                <dd className="text-xs text-gray-500 dark:text-zinc-400">{detail}</dd>
              </div>
            ))}
          </dl>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <RevenueMonthStackOS
              label="Leads by source"
              headline={count(total.leads)}
              rows={rows.map((row) => ({
                month: row.month,
                partial: row.partial,
                values: { meta: row.meta_leads, google: row.google_leads, inbound: row.other_inbound_leads, outbound: row.outbound_leads, unattributed: row.unattributed_leads },
              }))}
              series={leadSeries}
              format={count}
            />
            {total.spend_idr !== null && (
              <RevenueMonthStackOS
                label="Ad spend by campaign type"
                headline={money(total.spend_idr)}
                rows={rows.map((row) => ({
                  month: row.month,
                  partial: row.partial,
                  values: { meta_form: row.meta_form_spend_idr ?? 0, meta_traffic: row.meta_traffic_spend_idr ?? 0, google: row.google_spend_idr ?? 0 },
                }))}
                series={spendSeries}
                format={money}
              />
            )}
          </div>

          {data.first_ad_month && (
            <div className="overflow-x-auto rounded-lg border border-line-soft">
              <table className="w-full text-sm tabular-nums">
                <caption className="px-3 pt-2.5 pb-1 text-left text-xs text-gray-500 dark:text-zinc-400">Average per whole month before and since the first ad in {monthName(data.first_ad_month)}. A month that is still running is left out.</caption>
                <thead>
                  <tr className="border-b border-line-soft text-xs font-semibold text-gray-500 dark:text-zinc-400">
                    <th scope="col" className="px-3 py-2 text-left">
                      Period
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Leads
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      SQL
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Ad spend
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {averages.map((row) => (
                    <tr key={row.label} className="border-b border-line-soft text-gray-700 last:border-0 dark:text-zinc-300">
                      <th scope="row" className="px-3 py-2 text-left font-medium">
                        {row.label}{" "}
                        <span className="font-normal text-gray-500 dark:text-zinc-400">
                          ({row.months} {row.months === 1 ? "month" : "months"})
                        </span>
                      </th>
                      {row.values.map((value, index) => (
                        <td key={index} className="px-3 py-2 text-right">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <AnalyticsDataTableOS columns={monthColumns} rows={rows} rowKey={(row) => row.month} />
          <RevenueNotesOS notes={data.data_gaps.map((gap) => ({ key: gap.code, text: gap.message }))} />
        </div>
      )}
    </RevenueCardOS>
  );
}

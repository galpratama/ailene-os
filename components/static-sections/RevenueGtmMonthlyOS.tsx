"use client";

import type { GtmMonth, GtmMonthlyAverage, RevenueGtmMonthly } from "@/apis/revenue";
import RevenueCumulativeOS from "@/components/charts/RevenueCumulativeOS";
import RevenueMonthStackOS, { type MonthStackSeries } from "@/components/charts/RevenueMonthStackOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import RevenueStatRowOS from "@/components/elements/RevenueStatRowOS";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGtmMonthly } from "@/lib/actions";
import { decimal } from "@/lib/analytics-warehouse";
import { count, gtmMediaKindColors, money, monthName, percent, shortDate } from "@/lib/revenue";

type MonthRow = GtmMonth & { total_leads: number; total_sqls: number; total_spend: number | null };

const leadSeries: MonthStackSeries[] = [
  { key: "outbound", label: "Outbound", color: "var(--viz-5)" },
  { key: "meta", label: "Meta Ads", color: gtmMediaKindColors.meta_form },
  { key: "google", label: "Google Ads", color: gtmMediaKindColors.google },
  { key: "inbound", label: "Other inbound (SEO, social, referral, direct)", color: "var(--viz-4)" },
  { key: "unattributed", label: "Source unknown", color: "var(--viz-other)" },
];

function metaSpend(row: GtmMonth) {
  return row.meta_form_spend_idr === null || row.meta_traffic_spend_idr === null ? null : row.meta_form_spend_idr + row.meta_traffic_spend_idr;
}

const monthColumns: AnalyticsColumn<MonthRow>[] = [
  { key: "month", label: "Month", value: (row) => row.month, render: (row) => `${monthName(row.month)}${row.partial ? " (running)" : ""}` },
  { key: "spend", label: "Ad spend", value: (row) => row.spend_idr, render: (row) => money(row.spend_idr), align: "right" },
  { key: "meta_spend", label: "Meta spend", value: metaSpend, render: (row) => money(metaSpend(row)), align: "right" },
  { key: "google_spend", label: "Google spend", value: (row) => row.google_spend_idr, render: (row) => money(row.google_spend_idr), align: "right" },
  { key: "leads", label: "Leads", value: (row) => row.leads, render: (row) => count(row.leads), align: "right" },
  { key: "outbound_leads", label: "Outbound leads", value: (row) => row.outbound_leads, render: (row) => count(row.outbound_leads), align: "right" },
  { key: "meta_leads", label: "Meta leads", value: (row) => row.meta_leads, render: (row) => count(row.meta_leads), align: "right" },
  { key: "google_leads", label: "Google leads", value: (row) => row.google_leads, render: (row) => count(row.google_leads), align: "right" },
  { key: "sqls", label: "SQL", value: (row) => row.sqls, render: (row) => count(row.sqls), align: "right" },
  { key: "meta_sqls", label: "Meta SQL", value: (row) => row.meta_sqls, render: (row) => count(row.meta_sqls), align: "right" },
  { key: "google_sqls", label: "Google SQL", value: (row) => row.google_sqls, render: (row) => count(row.google_sqls), align: "right" },
  { key: "rate", label: "SQL rate", value: (row) => row.sql_rate, render: (row) => percent(row.sql_rate, 1), align: "right" },
  { key: "meetings", label: "Meetings", value: (row) => row.meetings, render: (row) => count(row.meetings), align: "right" },
  { key: "proposals", label: "Proposals", value: (row) => row.proposals, render: (row) => count(row.proposals), align: "right" },
  { key: "won", label: "Won", value: (row) => row.won, render: (row) => count(row.won), align: "right" },
  { key: "won_value", label: "Won value", value: (row) => row.won_value, render: (row) => money(row.won_value), align: "right" },
  { key: "open_value", label: "Open proposals", value: (row) => row.open_proposal_value, render: (row) => money(row.open_proposal_value), align: "right" },
  { key: "meta_cpl", label: "Meta cost per lead", value: (row) => row.meta_cost_per_lead_idr, render: (row) => money(row.meta_cost_per_lead_idr), align: "right" },
  { key: "google_cpl", label: "Google cost per lead", value: (row) => row.google_cost_per_lead_idr, render: (row) => money(row.google_cost_per_lead_idr), align: "right" },
  { key: "cps", label: "Spend per SQL", value: (row) => row.spend_per_sql_idr, render: (row) => money(row.spend_per_sql_idr), align: "right" },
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

function growth(before: number | null, since: number | null) {
  return before && since !== null ? since / before : null;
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
  const leadGrowth = data ? growth(data.before_ads.leads, data.since_ads.leads) : null;
  const sqlGrowth = data ? growth(data.before_ads.sqls, data.since_ads.sqls) : null;
  const firstAdMonth = data?.first_ad_month;
  const sqlsSinceAds = firstAdMonth ? rows.filter((row) => row.month >= firstAdMonth).reduce((sum, row) => sum + row.sqls, 0) : 0;
  const costPerSql = total && total.spend_idr !== null && sqlsSinceAds > 0 ? total.spend_idr / sqlsSinceAds : null;
  const year = period.end_date.slice(0, 4);

  return (
    <RevenueCardOS
      title={`Leads and SQL by month, ${year} to date`}
      description="Melihat apakah lead dan SQL naik setelah iklan berjalan. Selalu dihitung dari 1 Januari sampai tanggal akhir yang dipilih, dan tiap lead masuk ke bulan saat lead itu dibuat."
      source="both"
      isLoading={query.isLoading}
      error={query.error}
      onRetry={() => query.refetch()}
      isEmpty={rows.length === 0}
      emptyMessage={`No leads or ad spend in ${year} up to the selected end date.`}
    >
      {data && total && (
        <div className="flex flex-col gap-6">
          {leadGrowth !== null && sqlGrowth !== null && (
            <p className="max-w-prose text-base font-medium text-gray-900 dark:text-zinc-100">
              Since the first ads, an average whole month brings {decimal(leadGrowth)}x the leads and {decimal(sqlGrowth)}x the SQL of the months before.
            </p>
          )}
          <RevenueStatRowOS
            stats={[
              { label: "Leads", value: count(total.leads), detail: `to ${shortDate(data.end_date)}` },
              { label: "SQL", value: count(total.sqls), detail: `${percent(total.sql_rate, 1)} of leads` },
              { label: "Meetings", value: count(total.meetings), detail: `${count(total.proposals)} reached proposal` },
              { label: "Won", value: money(total.won_value), detail: `${count(total.won)} ${total.won === 1 ? "deal" : "deals"}` },
              { label: "Open proposals", value: money(total.open_proposal_value), detail: "quotation or estimated value" },
              { label: "Ad spend", value: money(total.spend_idr), detail: total.spend_idr === null ? "could not be loaded" : costPerSql !== null ? `${money(costPerSql)} per SQL since ads began` : data.first_ad_month ? "no SQL since ads began" : "no ads yet" },
            ]}
          />

          <RevenueMonthStackOS
            label="Leads per month by source, with SQL under each month"
            rows={rows.map((row) => ({
              month: row.month,
              partial: row.partial,
              values: { meta: row.meta_leads, google: row.google_leads, inbound: row.other_inbound_leads, outbound: row.outbound_leads, unattributed: row.unattributed_leads },
              notes: [`${count(row.sqls)} SQL`, percent(row.sql_rate, 1)],
            }))}
            series={leadSeries}
            format={count}
          />

          <div>
            <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-zinc-100">Cumulative, year to date</h4>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <RevenueCumulativeOS label="Leads" color="var(--viz-4)" format={count} points={rows.map((row) => ({ month: row.month, partial: row.partial, value: row.total_leads }))} />
              <RevenueCumulativeOS label="SQL" color="var(--viz-1)" format={count} points={rows.map((row) => ({ month: row.month, partial: row.partial, value: row.total_sqls }))} />
              {total.spend_idr !== null && <RevenueCumulativeOS label="Ad spend" color="var(--viz-3)" format={money} points={rows.map((row) => ({ month: row.month, partial: row.partial, value: row.total_spend }))} />}
            </div>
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

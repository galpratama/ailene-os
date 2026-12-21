"use client";

import type { RevenueGoogleAds, RevenueGoogleAdsCampaign } from "@/apis/revenue";
import WarehouseTrendChartOS from "@/components/charts/WarehouseTrendChartOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGoogleAds } from "@/lib/actions";
import { count, money, percent } from "@/lib/revenue";
import { TriangleAlert } from "lucide-react";

// Google reports enums in upper snake case (SEARCH, PERFORMANCE_MAX, ENABLED).
function enumLabel(value: string | null) {
  if (!value) return "";
  const words = value.toLowerCase().replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function campaignName(row: RevenueGoogleAdsCampaign) {
  if (row.campaign_id === null) return "No campaign ID";
  return row.campaign ?? row.campaign_id;
}

const campaignColumns: AnalyticsColumn<RevenueGoogleAdsCampaign>[] = [
  {
    key: "campaign",
    label: "Campaign",
    value: campaignName,
    render: (row) => (
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{campaignName(row)}</span>
        <span className="text-xs text-gray-500 dark:text-zinc-400">
          {row.campaign_id === null ? "Google Ads leads whose campaign was not stored" : [enumLabel(row.campaign_type), enumLabel(row.status)].filter(Boolean).join(" · ")}
        </span>
      </span>
    ),
  },
  { key: "spend", label: "Spend", value: (row) => row.spend_idr, render: (row) => money(row.spend_idr), align: "right" },
  { key: "impressions", label: "Impr.", value: (row) => row.impressions, render: (row) => count(row.impressions), align: "right" },
  { key: "clicks", label: "Clicks", value: (row) => row.clicks, render: (row) => count(row.clicks), align: "right" },
  { key: "ctr", label: "CTR", value: (row) => row.ctr, render: (row) => percent(row.ctr, 1), align: "right" },
  { key: "cpc", label: "CPC", value: (row) => row.cpc_idr, render: (row) => money(row.cpc_idr), align: "right" },
  { key: "conversions", label: "Google conv.", value: (row) => row.platform_conversions, render: (row) => count(row.platform_conversions), align: "right" },
  { key: "leads", label: "Leads", value: (row) => row.leads, align: "right" },
  { key: "sqls", label: "SQL", value: (row) => row.sqls, align: "right" },
  { key: "cps", label: "Cost per SQL", value: (row) => row.cost_per_sql_idr, render: (row) => money(row.cost_per_sql_idr), align: "right" },
];

// Google Ads delivery from the warehouse next to the OS leads it brought in, per campaign and per day.
export default function RevenueGoogleAdsOS({ period, enabled }: RevenueTabProps) {
  const query = useRevenue<RevenueGoogleAds>("google-ads", period, () => getRevenueGoogleAds(period), enabled);
  const data = query.data;
  const now = data?.current;
  const gaps = new Set((data?.data_gaps ?? []).map((gap) => gap.code));
  const daily = data?.daily ?? [];
  // GA4 can log Paid Search visits on days the synced account had no delivery, so clicks are compared on ad days only.
  const adDaySessions = !now || now.paid_search_sessions === null ? null : daily.filter((day) => day.impressions > 0).reduce((sum, day) => sum + (day.paid_search_sessions ?? 0), 0);
  const notes: string[] = [];
  if (gaps.has("google_ads_spend")) notes.push("Google Ads spend could not be loaded from the warehouse, so costs are empty. OS leads are still counted.");
  if (gaps.has("google_ads_campaign_id")) {
    notes.push("Some Google Ads leads have no stored campaign ID and sit in the “No campaign ID” row. Check that auto-tagging is on in Google Ads and that the biz form keeps gad_campaignid.");
  }
  if (gaps.has("web_sessions")) notes.push("Paid Search sessions could not be loaded from GA4, so clicks cannot be compared with visits.");
  if (now && adDaySessions !== null && now.clicks >= 20 && adDaySessions < now.clicks * 0.7) {
    notes.push(`On days with ads, GA4 recorded ${count(adDaySessions)} Paid Search sessions for ${count(now.clicks)} Google Ads clicks. Some visitors leave before the page loads, decline analytics, or land without the Google Ads tag.`);
  }
  if (now && now.clicks > 0 && now.platform_conversions === 0) {
    notes.push("Google Ads recorded no conversions this period. If leads did come in, the Google Ads conversion tag is probably not firing, so bidding has no lead signal.");
  }

  return (
    <RevenueCardOS
      title="Google Ads performance"
      description="Menilai apakah budget Google Ads menghasilkan lead dan SQL yang nyata di OS: spend dan klik dari Google dibandingkan dengan lead yang masuk dan lolos kualifikasi, per campaign dan per hari."
      source="both"
      isLoading={query.isLoading}
      error={query.error}
      onRetry={() => query.refetch()}
      isEmpty={!!now && now.spend_idr === 0 && now.impressions === 0 && now.leads === 0}
      emptyMessage="No Google Ads delivery or Google Ads leads in this period."
    >
      {data && now && (
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
            {[
              ["Spend", money(now.spend_idr), `${count(now.active_days)} active days · prev ${money(data.previous.spend_idr)}`],
              ["Clicks", count(now.clicks), `CTR ${percent(now.ctr, 1)} · ${count(now.impressions)} impr.`],
              ["Paid Search sessions", count(now.paid_search_sessions), `GA4 · ${count(adDaySessions)} on ad days`],
              ["Cost per click", money(now.cpc_idr), `prev ${money(data.previous.cpc_idr)}`],
              ["Leads · SQL", `${count(now.leads)} · ${count(now.sqls)}`, `SQL rate ${percent(now.lead_to_sql_rate)}`],
              ["Cost per SQL", money(now.cost_per_sql_idr), `per lead ${money(now.cost_per_lead_idr)}`],
              ["Google conversions", count(now.platform_conversions), "counted by Google, not the OS"],
            ].map(([label, value, detail]) => (
              <div key={label} className="min-w-0 rounded-lg border border-line-soft px-3 py-2.5">
                <dt className="truncate text-xs text-gray-500 dark:text-zinc-400">{label}</dt>
                <dd className="font-heading text-lg font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{value}</dd>
                <dd className="truncate text-xs text-gray-500 dark:text-zinc-400">{detail}</dd>
              </div>
            ))}
          </dl>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <WarehouseTrendChartOS
              label="Spend"
              headline={money(now.spend_idr)}
              points={daily.map((day) => ({ date: day.date, value: day.spend_idr }))}
              format={money}
              color="var(--viz-1)"
              syncId="google-ads"
            />
            <WarehouseTrendChartOS
              label="Clicks"
              headline={count(now.clicks)}
              points={daily.map((day) => ({ date: day.date, value: day.clicks }))}
              format={count}
              color="var(--viz-2)"
              syncId="google-ads"
            />
            <WarehouseTrendChartOS
              label="Paid Search sessions (GA4)"
              headline={count(now.paid_search_sessions)}
              points={daily.map((day) => ({ date: day.date, value: day.paid_search_sessions }))}
              format={count}
              color="var(--viz-4)"
              syncId="google-ads"
            />
            <WarehouseTrendChartOS
              label="OS leads"
              headline={count(now.leads)}
              points={daily.map((day) => ({ date: day.date, value: day.leads }))}
              format={count}
              color="var(--viz-3)"
              syncId="google-ads"
            />
          </div>

          {data.campaigns.length > 0 && (
            <AnalyticsDataTableOS columns={campaignColumns} rows={data.campaigns} rowKey={(row) => row.campaign_id ?? "none"} />
          )}

          {notes.length > 0 && (
            <ul className="flex flex-col gap-2">
              {notes.map((note) => (
                <li key={note} className="flex gap-2 text-xs text-gray-600 dark:text-zinc-300">
                  <TriangleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-kuning" />
                  {note}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </RevenueCardOS>
  );
}

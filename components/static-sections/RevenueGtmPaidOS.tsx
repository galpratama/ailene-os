"use client";

import type { GtmCampaign, GtmPaidMetrics, RevenueGtmPaid } from "@/apis/revenue";
import WarehouseRankedBarsOS from "@/components/charts/WarehouseRankedBarsOS";
import WarehouseShareBarsOS, { type ShareRow } from "@/components/charts/WarehouseShareBarsOS";
import WarehouseTrendChartOS from "@/components/charts/WarehouseTrendChartOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import Label from "@/components/labels/Label";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGtmPaid } from "@/lib/actions";
import { channelLabel, count, gtmMediaKindColors, gtmMediaKindLabels, money, percent, shortDate, vizInk } from "@/lib/revenue";

type Kind = RevenueGtmPaid["kinds"][number];

const TOP_COLOR = "var(--viz-4)";
const REST_COLOR = "var(--viz-other)";

function metricColumns<T extends GtmPaidMetrics>(): AnalyticsColumn<T>[] {
  return [
    { key: "spend", label: "Spend", value: (row) => row.spend_idr, render: (row) => money(row.spend_idr), align: "right" },
    { key: "spend_share", label: "Share of spend", value: (row) => row.spend_share, render: (row) => percent(row.spend_share), align: "right" },
    { key: "leads", label: "Leads", value: (row) => row.leads, render: (row) => count(row.leads), align: "right" },
    { key: "sqls", label: "SQL", value: (row) => row.sqls, render: (row) => count(row.sqls), align: "right" },
    { key: "cpl", label: "Cost per lead", value: (row) => row.cost_per_lead_idr, render: (row) => money(row.cost_per_lead_idr), align: "right" },
    { key: "cps", label: "Cost per SQL", value: (row) => row.cost_per_sql_idr, render: (row) => money(row.cost_per_sql_idr), align: "right" },
    { key: "proposals", label: "Proposals", value: (row) => row.proposals, render: (row) => count(row.proposals), align: "right" },
    { key: "impressions", label: "Impr.", value: (row) => row.impressions, render: (row) => count(row.impressions), align: "right" },
    { key: "clicks", label: "Clicks", value: (row) => row.clicks, render: (row) => count(row.clicks), align: "right" },
  ];
}

const kindColumns: AnalyticsColumn<Kind>[] = [
  {
    key: "kind",
    label: "Campaign type",
    value: (row) => gtmMediaKindLabels[row.kind],
    render: (row) => (
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-xs" style={{ backgroundColor: gtmMediaKindColors[row.kind] }} />
        {gtmMediaKindLabels[row.kind]}
      </span>
    ),
  },
  ...metricColumns<Kind>(),
];

function campaignName(row: GtmCampaign) {
  return row.campaign ?? row.campaign_id ?? `${channelLabel(row.platform)} leads without a campaign`;
}

const campaignColumns: AnalyticsColumn<GtmCampaign>[] = [
  {
    key: "campaign",
    label: "Campaign",
    value: campaignName,
    render: (row) => (
      <span className="flex w-44 min-w-0 flex-col whitespace-normal sm:w-72" title={campaignName(row)}>
        <span className="line-clamp-2 wrap-break-word">{campaignName(row)}</span>
        <span className="text-xs text-gray-500 dark:text-zinc-400">{row.kind ? gtmMediaKindLabels[row.kind] : "These leads could not be matched to a campaign"}</span>
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    value: (row) => (row.active === null ? null : row.active ? "Active" : "Paused"),
    render: (row) => (row.active === null ? "—" : <Label variant={row.active ? "hijau" : "gray"}>{row.active ? "Active" : "Paused"}</Label>),
  },
  ...metricColumns<GtmCampaign>(),
  { key: "first", label: "First day", value: (row) => row.first_date, render: (row) => shortDate(row.first_date) },
  { key: "makers", label: "Decision makers", value: (row) => row.decision_makers, render: (row) => count(row.decision_makers), align: "right" },
];

function kindRow(key: string, label: string, kinds: Kind[], value: (row: Kind) => number, format: (value: number) => string): ShareRow {
  return {
    key,
    label,
    total: format(kinds.reduce((sum, row) => sum + value(row), 0)),
    format,
    segments: kinds.map((row) => ({ key: gtmMediaKindLabels[row.kind], value: value(row), color: gtmMediaKindColors[row.kind], ink: vizInk(gtmMediaKindColors[row.kind]) })),
  };
}

function topRow(key: string, label: string, top: number, total: number, format: (value: number) => string): ShareRow {
  return {
    key,
    label,
    total: format(total),
    format,
    segments: [
      { key: "This campaign", value: top, color: TOP_COLOR, ink: vizInk(TOP_COLOR) },
      { key: "All other campaigns", value: Math.max(total - top, 0), color: REST_COLOR, ink: vizInk(REST_COLOR) },
    ],
  };
}

// Where the paid budget went, and which campaigns turned it into qualified leads.
export default function RevenueGtmPaidOS({ period, enabled }: RevenueTabProps) {
  const query = useRevenue<RevenueGtmPaid>("gtm/paid", period, () => getRevenueGtmPaid(period), enabled);
  const data = query.data;
  const totals = data?.totals;
  const kinds = data?.kinds ?? [];
  const campaigns = data?.campaigns ?? [];
  const top = data?.top_campaign;
  // Without Meta delivery its leads cannot be split by campaign, and without a spend total no share is meaningful.
  const metaMissing = !!data?.data_gaps.some((gap) => gap.code === "warehouse_unavailable");
  const hasShares = !!totals && totals.spend_idr !== null;
  const topCampaign = campaigns.find((row) => row.campaign_id !== null && row.campaign_id === top?.campaign_id);
  const card = { isLoading: query.isLoading, error: query.error, onRetry: () => query.refetch() };
  const steps = totals
    ? [
        { key: "leads", label: "Leads", noun: "leads", value: totals.leads },
        { key: "contacted", label: "Contacted", noun: "contacted", value: totals.leads - totals.untouched },
        { key: "engaged", label: "Engaged", noun: "engaged", value: totals.engaged },
        { key: "sqls", label: "SQL", noun: "SQL", value: totals.sqls },
        { key: "meetings", label: "Meeting booked", noun: "meetings", value: totals.meetings },
        { key: "proposals", label: "Proposal", noun: "proposals", value: totals.proposals },
        { key: "won", label: "Won", noun: "won", value: totals.won },
      ]
    : [];

  return (
    <>
      <RevenueCardOS
        title="Paid budget by campaign type"
        description="Membandingkan porsi budget dengan porsi lead dan SQL yang dihasilkan tiap jenis campaign. Idealnya porsi SQL sama atau lebih besar dari porsi budget."
        source="both"
        {...card}
        isEmpty={!!totals && !totals.spend_idr && totals.leads === 0}
        emptyMessage="No paid spend or paid leads in this period."
      >
        {metaMissing && <p className="text-sm text-gray-600 dark:text-zinc-300">Leads and spend cannot be split by campaign type until Meta Ads data loads again.</p>}
        <div className="grid grid-cols-1 gap-5 2xl:grid-cols-5">
          {hasShares && (
            <div className="min-w-0 2xl:col-span-2">
              <WarehouseShareBarsOS
                rows={[kindRow("spend", "Spend", kinds, (row) => row.spend_idr ?? 0, money), kindRow("leads", "Leads", kinds, (row) => row.leads, count), kindRow("sqls", "SQL", kinds, (row) => row.sqls, count)]}
                legend={kinds.map((row) => ({ key: gtmMediaKindLabels[row.kind], color: gtmMediaKindColors[row.kind] }))}
              />
            </div>
          )}
          {!metaMissing && (
            <div className={`min-w-0 ${hasShares ? "2xl:col-span-3" : "2xl:col-span-5"}`}>
              <AnalyticsDataTableOS columns={kindColumns} rows={kinds} rowKey={(row) => row.kind} />
            </div>
          )}
        </div>
        <RevenueNotesOS className="mt-3" notes={(data?.data_gaps ?? []).map((gap) => ({ key: gap.code, text: gap.message }))} />
      </RevenueCardOS>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RevenueCardOS
          title="Best campaign against the rest"
          description="Campaign dengan SQL terbanyak (lalu lead terbanyak) dibandingkan semua campaign lain. Porsi hasil yang jauh di atas porsi spend berarti budget sebaiknya dipusatkan ke sana."
          source="both"
          {...card}
          isEmpty={!!data && !topCampaign}
          emptyMessage={metaMissing ? "Meta Ads data could not be loaded." : "No Meta campaign brought in leads in this period."}
        >
          {topCampaign && totals && top && (
            <div className="flex flex-col gap-5">
              <div>
                <p className="mb-3 text-sm font-medium wrap-break-word text-gray-900 dark:text-zinc-100">{campaignName(topCampaign)}</p>
                <WarehouseShareBarsOS
                  rows={[
                    ...(totals.spend_idr === null ? [] : [topRow("spend", "Spend", topCampaign.spend_idr ?? 0, totals.spend_idr, money)]),
                    topRow("leads", "Leads", topCampaign.leads, totals.leads, count),
                    topRow("sqls", "SQL", topCampaign.sqls, totals.sqls, count),
                  ]}
                  legend={[
                    { key: "This campaign", color: TOP_COLOR },
                    { key: "All other campaigns", color: REST_COLOR },
                  ]}
                />
              </div>
              {top.weeks.length > 0 && (
                <div className="grid grid-cols-1 gap-4 border-t border-line-soft pt-4 sm:grid-cols-2">
                  <WarehouseTrendChartOS label="Cost per Meta lead, by week" points={top.weeks.map((week) => ({ date: week.week_start, value: week.cost_per_lead_idr }))} format={money} color="var(--viz-3)" syncId="gtm-top-campaign" />
                  <WarehouseTrendChartOS label="Link CTR, by week" points={top.weeks.map((week) => ({ date: week.week_start, value: week.link_ctr }))} format={(value) => percent(value, 1)} color="var(--viz-2)" allowDecimals syncId="gtm-top-campaign" />
                  <p className="text-xs leading-relaxed text-gray-500 sm:col-span-2 dark:text-zinc-400">
                    Weeks start on Monday. Rising cost with falling CTR is a sign that the audience has seen the ad too often.
                    {top.weeks.some((week) => week.partial) && " The first or last week is only partly inside the selected dates."}
                  </p>
                </div>
              )}
            </div>
          )}
        </RevenueCardOS>

        <RevenueCardOS
          title="Paid leads, step by step"
          description="Mengikuti lead dari iklan sampai closing untuk melihat di langkah mana mereka paling banyak berhenti. Persentase dihitung dari langkah sebelumnya."
          source="os"
          {...card}
          isEmpty={totals?.leads === 0}
          emptyMessage="No paid leads in this period."
        >
          <WarehouseRankedBarsOS
            maxValue={totals?.leads}
            color="var(--viz-3)"
            items={steps.map((step, index) => {
              const before = index > 0 ? steps[index - 1].value : 0;
              const rate = before > 0 ? step.value / before : null;
              return {
                key: step.key,
                label: step.label,
                sublabel: rate === null ? undefined : `${percent(rate)} of ${steps[index - 1].noun}`,
                value: step.value,
                display: count(step.value),
                rows: [
                  { label: "paid leads", value: count(step.value) },
                  { label: "of all paid leads", value: percent(totals && totals.leads > 0 ? step.value / totals.leads : null, 1) },
                ],
              };
            })}
          />
          {!!totals?.disqualified && (
            <p className="mt-4 text-xs text-gray-500 dark:text-zinc-400">
              {count(totals.disqualified)} of these leads were disqualified, {percent(totals.disqualified / totals.leads)} of all paid leads.
            </p>
          )}
        </RevenueCardOS>
      </div>

      <RevenueCardOS
        title="Campaign scorecard"
        description="Rapor tiap campaign Meta dan Google: budget yang dipakai dibandingkan lead, SQL, dan proposal yang tercatat di OS. Klik judul kolom untuk mengurutkan."
        source="both"
        {...card}
        isEmpty={campaigns.length === 0}
        emptyMessage="No campaign ran in this period."
      >
        <AnalyticsDataTableOS columns={campaignColumns} rows={campaigns} rowKey={(row) => `${row.platform}:${row.campaign_id ?? row.kind ?? "none"}`} />
      </RevenueCardOS>
    </>
  );
}

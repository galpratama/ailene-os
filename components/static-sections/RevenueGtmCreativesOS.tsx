"use client";

import type { GtmCreative, GtmCreativeGroup, RevenueGtmCreatives } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import AdCreativeCardOS from "@/components/elements/AdCreativeCardOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGtmCreatives } from "@/lib/actions";
import { count, gtmCreativeGroupLabels, money, shortDate } from "@/lib/revenue";
import { useState } from "react";

const FIRST_CARDS = 6;

const groupColumns: AnalyticsColumn<GtmCreativeGroup>[] = [
  { key: "group", label: "Creative", value: (row) => gtmCreativeGroupLabels[row.group] },
  { key: "ads", label: "Ads", value: (row) => row.ads, render: (row) => count(row.ads), align: "right" },
  { key: "spend", label: "Spend", value: (row) => row.spend_idr, render: (row) => money(row.spend_idr), align: "right" },
  { key: "leads", label: "Leads", value: (row) => row.leads, render: (row) => count(row.leads), align: "right" },
  { key: "sqls", label: "SQL", value: (row) => row.sqls, render: (row) => count(row.sqls), align: "right" },
  { key: "cpl", label: "Cost per lead", value: (row) => row.cost_per_lead_idr, render: (row) => money(row.cost_per_lead_idr), align: "right" },
  { key: "cps", label: "Cost per SQL", value: (row) => row.cost_per_sql_idr, render: (row) => money(row.cost_per_sql_idr), align: "right" },
];

function expiredNote(creative: GtmCreative) {
  const ended = creative.review?.promo_ends_on;
  return `${creative.ad_name ?? creative.ad_id} is still running with a promo that ended${ended ? ` on ${shortDate(ended)}` : ""}. Update the creative or pause the ad.`;
}

// What the Meta ads look like, next to what they brought in and why staff think so.
export default function RevenueGtmCreativesOS({ period, enabled }: RevenueTabProps) {
  const query = useRevenue<RevenueGtmCreatives>("gtm/creatives", period, () => getRevenueGtmCreatives(period), enabled);
  const [showAll, setShowAll] = useState(false);
  const data = query.data;
  const creatives = data?.creatives ?? [];
  const shown = showAll ? creatives : creatives.slice(0, FIRST_CARDS);

  return (
    <RevenueCardOS
      title="Meta creatives"
      description="Melihat jenis kreatif mana yang menghasilkan lead dan SQL, beserta catatan review tim. Verdict dan catatan diisi manual di data warehouse, bukan dihitung otomatis."
      source="both"
      isLoading={query.isLoading}
      error={query.error}
      onRetry={() => query.refetch()}
      isEmpty={creatives.length === 0}
      emptyMessage={data?.data_gaps[0]?.message ?? "No Meta ad ran in this period."}
    >
      <div className="flex flex-col gap-4">
        <RevenueNotesOS notes={creatives.filter((row) => row.running_expired_promo).map((row) => ({ key: row.ad_id, text: expiredNote(row) }))} />
        <AnalyticsDataTableOS columns={groupColumns} rows={data?.groups ?? []} rowKey={(row) => row.group} />
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((creative) => (
            <AdCreativeCardOS key={creative.ad_id} creative={creative} />
          ))}
        </ul>
        {creatives.length > FIRST_CARDS && (
          <AppButton type="button" variant="outline" size="md" className="self-center" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show fewer ads" : `Show all ${count(creatives.length)} ads`}
          </AppButton>
        )}
        <RevenueNotesOS notes={(data?.data_gaps ?? []).map((gap) => ({ key: gap.code, text: gap.message }))} />
      </div>
    </RevenueCardOS>
  );
}

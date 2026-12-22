"use client";

import type { RevenueGtmChannels, RevenueGtmPaid } from "@/apis/revenue";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGtmChannels, getRevenueGtmPaid } from "@/lib/actions";
import { channelLabel, count, gtmMediaKindLabels, money, percent } from "@/lib/revenue";

type Finding = { key: string; title: string; detail: string };

// A rate from one or two leads says nothing, so channels below this size are never called the best.
const MIN_RATED_LEADS = 3;

function plural(value: number, one: string, many = `${one}s`) {
  return `${count(value)} ${value === 1 ? one : many}`;
}

function channelFindings(data: RevenueGtmChannels): Finding[] {
  const findings: Finding[] = [];
  const biggest = [...data.channels].sort((a, b) => b.leads - a.leads)[0];
  if (biggest?.leads > 0) {
    findings.push({
      key: "volume",
      title: `${channelLabel(biggest.channel)} brings ${percent(biggest.lead_share)} of leads${data.totals.sqls > 0 ? ` and ${percent(biggest.sql_share)} of SQL` : ""}`,
      detail: `${plural(biggest.leads, "lead")}, ${count(biggest.sqls)} SQL, a ${percent(biggest.sql_rate, 1)} SQL rate against ${percent(data.totals.sql_rate, 1)} overall.`,
    });
  }
  const best = data.channels.filter((row) => row.leads >= MIN_RATED_LEADS && row.sqls > 0).sort((a, b) => (b.sql_rate ?? 0) - (a.sql_rate ?? 0))[0];
  if (best && best.channel !== biggest?.channel) {
    findings.push({
      key: "quality",
      title: `${channelLabel(best.channel)} leads qualify most often`,
      detail: `${count(best.sqls)} of ${plural(best.leads, "lead")} became SQL (${percent(best.sql_rate)})${best.leads < 20 ? ", still a small sample" : ""}.`,
    });
  }
  const free = data.channels.filter((row) => row.kind !== "paid");
  const freeLeads = free.reduce((sum, row) => sum + row.leads, 0);
  const freeSqls = free.reduce((sum, row) => sum + row.sqls, 0);
  if (freeSqls > 0 && freeLeads < data.totals.leads) {
    findings.push({
      key: "unpaid",
      title: `Channels without media cost bring ${percent(freeSqls / data.totals.sqls)} of SQL from ${percent(freeLeads / data.totals.leads)} of leads`,
      detail: `${count(freeSqls)} SQL from ${plural(freeLeads, "lead")}. Team time is not counted as a cost here.`,
    });
  }
  if (data.totals.untouched > 0) {
    findings.push({
      key: "untouched",
      title: `${plural(data.totals.untouched, "lead has", "leads have")} not been contacted`,
      detail: `${percent(data.totals.untouched / data.totals.leads)} of the leads in this period are still waiting for a first attempt.`,
    });
  }
  return findings;
}

function paidFindings(data: RevenueGtmPaid): Finding[] {
  const findings: Finding[] = [];
  const top = data.campaigns.find((row) => row.campaign_id !== null && row.campaign_id === data.top_campaign?.campaign_id);
  if (top && top.sqls > 0) {
    findings.push({
      key: "campaign",
      title: `One campaign brings ${percent(top.sql_share)} of paid SQL on ${percent(top.spend_share)} of spend`,
      detail: `${top.campaign ?? top.campaign_id}: ${plural(top.leads, "lead")} and ${count(top.sqls)} SQL for ${money(top.spend_idr)}.`,
    });
  }
  const idle = data.kinds.filter((row) => row.sqls === 0 && (row.spend_idr ?? 0) > 0);
  if (idle.length > 0) {
    const spend = idle.reduce((sum, row) => sum + (row.spend_idr ?? 0), 0);
    const share = idle.reduce((sum, row) => sum + (row.spend_share ?? 0), 0);
    findings.push({
      key: "idle",
      title: `${percent(share)} of ad spend has no SQL yet`,
      detail: `${money(spend)} so far: ${idle.map((row) => `${gtmMediaKindLabels[row.kind]} (${plural(row.leads, "lead")})`).join(", ")}.`,
    });
  }
  return findings;
}

// Headlines computed from the same figures as the cards below, so they change with the dates.
export default function RevenueGtmFindingsOS({ period, periodLabel, enabled }: RevenueTabProps) {
  const channels = useRevenue<RevenueGtmChannels>("gtm/channels", period, () => getRevenueGtmChannels(period), enabled);
  const paid = useRevenue<RevenueGtmPaid>("gtm/paid", period, () => getRevenueGtmPaid(period), enabled);
  const findings = [...(channels.data ? channelFindings(channels.data) : []), ...(paid.data ? paidFindings(paid.data) : [])];

  return (
    <RevenueCardOS
      title="What stands out"
      description="Ringkasan otomatis dari angka di bawah untuk periode yang dipilih, bukan analisis yang ditulis manual."
      isLoading={channels.isLoading || paid.isLoading}
      error={findings.length === 0 ? (channels.error ?? paid.error) : null}
      onRetry={() => {
        void channels.refetch();
        void paid.refetch();
      }}
      isEmpty={findings.length === 0}
      emptyMessage={`No leads or ad spend to summarise for ${periodLabel}.`}
    >
      <ul className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
        {findings.map((finding) => (
          <li key={finding.key} className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{finding.title}</p>
            <p className="mt-0.5 text-sm leading-relaxed wrap-break-word text-gray-600 dark:text-zinc-300">{finding.detail}</p>
          </li>
        ))}
      </ul>
    </RevenueCardOS>
  );
}

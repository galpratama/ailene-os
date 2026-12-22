"use client";

import type { GtmChannel, RevenueGtmChannels } from "@/apis/revenue";
import WarehouseShareBarsOS, { type ShareRow } from "@/components/charts/WarehouseShareBarsOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import RevenueKpiOS from "@/components/elements/RevenueKpiOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getRevenueGtmChannels } from "@/lib/actions";
import { channelLabel, count, gtmChannelKindColors, gtmChannelKindLabels, gtmChannelKinds, money, percent, vizInk } from "@/lib/revenue";

function ShareCell({ value, color }: { value: number | null; color: string }) {
  return (
    <span className="flex items-center justify-end gap-2">
      <span aria-hidden="true" className="flex w-12 justify-end">
        <span className="h-2.5" style={{ width: `${(value ?? 0) * 100}%`, backgroundColor: color }} />
      </span>
      <span className="w-9">{percent(value)}</span>
    </span>
  );
}

const channelColumns: AnalyticsColumn<GtmChannel>[] = [
  {
    key: "channel",
    label: "Channel",
    value: (row) => channelLabel(row.channel),
    render: (row) => (
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-xs" style={{ backgroundColor: gtmChannelKindColors[row.kind] }} />
        <span className="flex flex-col">
          {channelLabel(row.channel)}
          {row.kind !== row.channel && <span className="text-xs text-gray-500 dark:text-zinc-400">{gtmChannelKindLabels[row.kind]}</span>}
        </span>
      </span>
    ),
  },
  { key: "sessions", label: "Sessions", value: (row) => row.sessions, render: (row) => count(row.sessions), align: "right" },
  { key: "leads", label: "Leads", value: (row) => row.leads, render: (row) => count(row.leads), align: "right" },
  { key: "lead_share", label: "% of leads", value: (row) => row.lead_share, render: (row) => <ShareCell value={row.lead_share} color={gtmChannelKindColors[row.kind]} />, align: "right" },
  { key: "sqls", label: "SQL", value: (row) => row.sqls, render: (row) => count(row.sqls), align: "right" },
  { key: "sql_share", label: "% of SQL", value: (row) => row.sql_share, render: (row) => <ShareCell value={row.sql_share} color={gtmChannelKindColors[row.kind]} />, align: "right" },
  { key: "rate", label: "SQL rate", value: (row) => row.sql_rate, render: (row) => percent(row.sql_rate, 1), align: "right" },
  { key: "spend", label: "Ad spend", value: (row) => row.spend_idr, render: (row) => money(row.spend_idr), align: "right" },
  { key: "cps", label: "Cost per SQL", value: (row) => row.cost_per_sql_idr, render: (row) => money(row.cost_per_sql_idr), align: "right" },
  { key: "meetings", label: "Meetings", value: (row) => row.meetings, render: (row) => count(row.meetings), align: "right" },
  { key: "proposals", label: "Proposals", value: (row) => row.proposals, render: (row) => count(row.proposals), align: "right" },
  { key: "won", label: "Won", value: (row) => row.won, render: (row) => count(row.won), align: "right" },
  { key: "makers", label: "Decision makers", value: (row) => row.decision_makers, render: (row) => count(row.decision_makers), align: "right" },
  { key: "disqualified", label: "Disqualified", value: (row) => row.disqualified, render: (row) => count(row.disqualified), align: "right" },
  { key: "untouched", label: "Not contacted", value: (row) => row.untouched, render: (row) => count(row.untouched), align: "right" },
];

function shareRow(key: string, label: string, channels: GtmChannel[], value: (row: GtmChannel) => number): ShareRow {
  const segments = gtmChannelKinds.map((kind) => ({
    key: gtmChannelKindLabels[kind],
    value: channels.filter((row) => row.kind === kind).reduce((sum, row) => sum + value(row), 0),
    color: gtmChannelKindColors[kind],
    ink: vizInk(gtmChannelKindColors[kind]),
  }));
  return { key, label, total: count(segments.reduce((sum, segment) => sum + segment.value, 0)), format: count, segments };
}

// Which channel brings leads, and which brings leads that qualify.
export default function RevenueGtmChannelsOS({ period, enabled }: RevenueTabProps) {
  const query = useRevenue<RevenueGtmChannels>("gtm/channels", period, () => getRevenueGtmChannels(period), enabled);
  const data = query.data;
  const totals = data?.totals;
  const channels = data?.channels ?? [];
  const kinds = gtmChannelKinds.filter((kind) => channels.some((row) => row.kind === kind));

  return (
    <>
      {!query.isError && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
          <RevenueKpiOS
            label="Leads"
            value={count(totals?.leads)}
            lines={[`${count(totals?.decision_makers)} are decision makers`]}
            info="Pipelines created in the period. A decision maker has a founder, owner, C-level, director, head, or manager title on the primary contact."
            isLoading={query.isLoading}
          />
          <RevenueKpiOS label="SQL" value={count(totals?.sqls)} lines={[`${percent(totals?.sql_rate, 1)} of leads`]} info="Leads from the period that have reached the qualified stage or further by now." isLoading={query.isLoading} />
          <RevenueKpiOS label="Meetings" value={count(totals?.meetings)} lines={["booked by those leads so far"]} info="Leads from the period with a booked meeting, or already handed to the BDR." isLoading={query.isLoading} />
          <RevenueKpiOS
            label="Proposals"
            value={count(totals?.proposals)}
            lines={[`${count(totals?.won)} won so far`]}
            info="Leads that have reached the quotation stage. A lost deal only counts when its stage history shows it had a proposal."
            isLoading={query.isLoading}
          />
          <RevenueKpiOS label="Ad spend" value={money(totals?.spend_idr)} lines={["Meta Ads and Google Ads"]} info="Delivery cost in the period, from the marketing warehouse." isLoading={query.isLoading} />
          <RevenueKpiOS label="Website sessions" value={count(totals?.sessions)} lines={["all channels, from GA4"]} info="Visits to the website in the period, including visits that never became a lead." isLoading={query.isLoading} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-5">
        <RevenueCardOS
          title="Channel scorecard"
          description="Membandingkan volume dan kualitas tiap channel: berapa lead yang masuk, berapa yang jadi SQL, dan berapa biayanya. Lead dihitung dari tanggal masuk, lalu diikuti sampai stage terjauhnya saat ini."
          source="both"
          className="2xl:col-span-3"
          isLoading={query.isLoading}
          error={query.error}
          onRetry={() => query.refetch()}
          isEmpty={channels.every((row) => row.leads === 0 && !row.sessions && !row.spend_idr)}
          emptyMessage="No leads, sessions, or ad spend in this period."
        >
          <AnalyticsDataTableOS columns={channelColumns} rows={channels} rowKey={(row) => row.channel} />
          <RevenueNotesOS className="mt-3" notes={(data?.data_gaps ?? []).map((gap) => ({ key: gap.code, text: gap.message }))} />
        </RevenueCardOS>
        <RevenueCardOS
          title="Traffic, leads, and SQL by channel type"
          description="Kalau porsi sebuah channel mengecil dari sessions ke SQL, traffic-nya ramai tapi jarang lolos kualifikasi. Outbound tidak punya sessions karena tidak lewat website."
          source="both"
          className="2xl:col-span-2"
          isLoading={query.isLoading}
          error={query.error}
          onRetry={() => query.refetch()}
          isEmpty={!!totals && totals.leads === 0 && !totals.sessions}
          emptyMessage="No leads or sessions in this period."
        >
          <WarehouseShareBarsOS
            rows={[
              ...(totals?.sessions === null ? [] : [shareRow("sessions", "Website sessions", channels, (row) => row.sessions ?? 0)]),
              shareRow("leads", "Leads", channels, (row) => row.leads),
              shareRow("sqls", "SQL", channels, (row) => row.sqls),
              shareRow("proposals", "Proposals", channels, (row) => row.proposals),
            ]}
            legend={kinds.map((kind) => ({ key: gtmChannelKindLabels[kind], color: gtmChannelKindColors[kind] }))}
          />
        </RevenueCardOS>
      </div>
    </>
  );
}

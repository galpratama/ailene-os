import type { CreativeBenchmark, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import AdThumbnailOS from "@/components/elements/AdThumbnailOS";
import InfoTooltipOS from "@/components/elements/InfoTooltipOS";
import AppSearchableSelect, { type AppLoadOptionsResult, type AppSearchableOption } from "@/components/fields/AppSearchableSelect";
import CreativeRatingLabelOS from "@/components/labels/CreativeRatingLabelOS";
import CreativeReviewLabelOS from "@/components/labels/CreativeReviewLabelOS";
import CreativeRunningLabelOS from "@/components/labels/CreativeRunningLabelOS";
import Label from "@/components/labels/Label";
import { creativeMetricGroups, creativeRatingReason, creativeTitle, isRunning, metricWinners, type CreativeMetric } from "@/lib/creatives";
import { gtmMediaKindLabels, revenuePeriodLabel } from "@/lib/revenue";
import type { ReactNode } from "react";

// Indexed by the number of ads: a phone fits two columns and scrolls sideways to the rest.
const tableWidths = ["", "", "sm:min-w-130", "min-w-118 sm:min-w-180", "min-w-152 sm:min-w-230"];
const labelCell = "sticky left-0 z-1 bg-card-bg px-3 text-left sm:px-4 align-top font-normal";

const detailRows: { label: string; render: (creative: LibraryCreative) => ReactNode }[] = [
  { label: "Ad name", render: (row) => <span className="wrap-break-word">{row.ad_name ?? row.ad_id}</span> },
  { label: "Ad type", render: (row) => gtmMediaKindLabels[row.kind] },
  { label: "Format", render: (row) => (row.format ? row.format.charAt(0).toUpperCase() + row.format.slice(1) : "—") },
  { label: "First to last day", render: (row) => (row.first_date && row.last_date ? revenuePeriodLabel(row.first_date, row.last_date) : "—") },
  { label: "Team review", render: (row) => <CreativeReviewLabelOS verdict={row.review?.verdict ?? null} /> },
  { label: "Campaign", render: (row) => <span className="wrap-break-word">{row.campaign ?? "—"}</span> },
];

function GroupRow({ title, hint, span }: { title: string; hint?: string; span: number }) {
  return (
    <tr className="border-t border-line">
      <th scope="colgroup" colSpan={span} className="px-3 pb-1 pt-5 text-left sm:px-4">
        <span className="sticky left-3 sm:left-4 inline-flex items-center gap-1 text-sm font-semibold text-gray-900 dark:text-zinc-100">
          {title}
          {hint && <InfoTooltipOS label={title} explanation={hint} />}
        </span>
      </th>
    </tr>
  );
}

function MetricRow({ metric, creatives, bars }: { metric: CreativeMetric; creatives: LibraryCreative[]; bars: boolean }) {
  const winners = metricWinners(metric, creatives);
  const values = creatives.map((creative) => metric.value(creative));
  const largest = Math.max(...values.map((value) => value ?? 0));
  if (values.every((value) => value === null)) return null;

  return (
    <tr className="border-t border-line-soft">
      <th scope="row" className={`${labelCell} py-3 text-sm text-gray-600 dark:text-zinc-300`}>{metric.label}</th>
      {creatives.map((creative, index) => {
        const value = values[index];
        const best = winners.includes(creative.ad_id);
        return (
          <td key={creative.ad_id} className="px-2 py-3 align-top sm:px-4">
            <span className="flex min-h-6.5 flex-wrap items-center gap-2">
              <span className={`text-base tabular-nums ${best ? "font-semibold text-gray-900 dark:text-zinc-100" : "text-gray-700 dark:text-zinc-300"}`}>{metric.format(value)}</span>
              {best && <Label variant="hijau">Best</Label>}
            </span>
            {bars && value !== null && largest > 0 && (
              <span aria-hidden="true" className="mt-1.5 block h-1.5 rounded-full bg-line-soft">
                <span className={`block h-full rounded-full ${best ? "bg-viz-1" : "bg-viz-other"}`} style={{ width: `${(value / largest) * 100}%` }} />
              </span>
            )}
          </td>
        );
      })}
    </tr>
  );
}

// One column per ad and one row per figure, so every ad is read against the same measures.
export default function CreativeCompareTableOS({
  creatives,
  benchmarks,
  coverageStart,
  coverageEnd,
  optionOf,
  loadOptions,
  onReplace,
  onOpen,
}: {
  creatives: LibraryCreative[];
  benchmarks: CreativeBenchmark[];
  coverageStart: string | null;
  coverageEnd: string | null;
  optionOf: (creative: LibraryCreative) => AppSearchableOption;
  loadOptions: (search: string) => Promise<AppLoadOptionsResult>;
  // A null replacement removes the column.
  onReplace: (current: string, next: string | null) => void;
  onOpen: (creative: LibraryCreative) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card-bg">
      <table className={`w-full table-fixed ${tableWidths[creatives.length]}`}>
        <colgroup>
          <col className="w-26 sm:w-52" />
          {creatives.map((creative) => (
            <col key={creative.ad_id} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <td className={labelCell} />
            {creatives.map((creative, index) => {
              const name = creative.ad_name ?? creative.ad_id;
              const { title, context } = creativeTitle(creative);
              return (
                <th key={creative.ad_id} scope="col" className="px-2 py-4 text-left sm:px-4 align-top font-normal">
                  <div className="flex flex-col gap-3">
                    <AppSearchableSelect
                      selectId={`compare-ad-${index}`}
                      ariaLabel={`Creative ${index + 1}`}
                      placeholder="Choose a creative..."
                      value={optionOf(creative)}
                      loadOptions={loadOptions}
                      onChange={(option) => onReplace(creative.ad_id, option ? String(option.value) : null)}
                    />
                    <AppButton type="button" variant="bare" size="bare" className="w-full max-w-44 rounded-lg" onClick={() => onOpen(creative)}>
                      <AdThumbnailOS url={creative.image_url} fill />
                      <span className="sr-only">Open detail for {name}</span>
                    </AppButton>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium wrap-break-word text-gray-900 dark:text-zinc-100">{title}</span>
                      {context && <span className="text-xs text-gray-500 dark:text-zinc-400">{context}</span>}
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      <CreativeRatingLabelOS rating={creative.rating} />
                      <CreativeRunningLabelOS running={isRunning(creative, coverageEnd)} />
                    </span>
                    <span className="text-sm leading-relaxed text-gray-600 dark:text-zinc-300">
                      {creativeRatingReason(creative, benchmarks.find((row) => row.kind === creative.kind), coverageStart)}
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        {creativeMetricGroups.map((group, index) => (
          <tbody key={group.title}>
            <GroupRow title={group.title} hint={group.hint} span={creatives.length + 1} />
            {group.metrics.map((metric) => (
              <MetricRow key={metric.key} metric={metric} creatives={creatives} bars={index === 0} />
            ))}
          </tbody>
        ))}
        <tbody>
          <GroupRow title="Details" span={creatives.length + 1} />
          {detailRows.map((row) => (
            <tr key={row.label} className="border-t border-line-soft">
              <th scope="row" className={`${labelCell} py-3 text-sm text-gray-600 dark:text-zinc-300`}>{row.label}</th>
              {creatives.map((creative) => (
                <td key={creative.ad_id} className="px-2 py-3 align-top text-sm sm:px-4 text-gray-700 dark:text-zinc-300">{row.render(creative)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

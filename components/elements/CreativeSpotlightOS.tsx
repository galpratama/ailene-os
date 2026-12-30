import type { CreativeBenchmark, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import AdThumbnailOS from "@/components/elements/AdThumbnailOS";
import CreativeSummaryLabelsOS from "@/components/labels/CreativeSummaryLabelsOS";
import { creativeCost, creativeCostGap, creativePerDay, creativeResultLabels, creativeSqls, creativeTitle, dailyCount } from "@/lib/creatives";
import { count, money } from "@/lib/revenue";

function CostBar({ label, value, largest, tone }: { label: string; value: number; largest: number; tone: string }) {
  return (
    <span className="grid grid-cols-[3.5rem_1fr_4.5rem] items-center gap-2 text-xs">
      <span className="text-gray-500 dark:text-zinc-400">{label}</span>
      <span aria-hidden="true" className={`block h-2 rounded-r-sm ${tone}`} style={{ width: `${(value / largest) * 100}%` }} />
      <span className="text-right font-medium tabular-nums text-gray-900 dark:text-zinc-100">{creativeCost(value)}</span>
    </span>
  );
}

// The one ad a summary card puts forward: a large picture, its cost against the typical ad, and what it brought in.
export default function CreativeSpotlightOS({
  creative,
  caption,
  benchmark,
  coverageEnd,
  onOpen,
}: {
  creative: LibraryCreative;
  caption: string;
  benchmark: CreativeBenchmark | undefined;
  coverageEnd: string | null;
  onOpen: () => void;
}) {
  const { title, context } = creativeTitle(creative);
  const names = creativeResultLabels[creative.kind === "meta_form" ? "lead" : "landing_page_view"];
  const cost = creative.cost_per_result_idr;
  const typical = benchmark?.cost_per_result_idr ?? null;
  const sqls = creativeSqls(creative);
  const figures = [
    { label: names.short, value: count(creative.results) },
    { label: "Per day", value: dailyCount(creativePerDay(creative, creative.results)) },
    { label: "Spend", value: money(creative.spend_idr) },
    ...(sqls === null ? [] : [{ label: "SQLs", value: count(sqls) }]),
  ];

  return (
    <AppButton type="button" variant="row" size="bare" className="-mx-2 flex-col gap-4 rounded-lg p-2 text-left transition-colors" onClick={onOpen}>
      <span className="flex w-full gap-4">
        <AdThumbnailOS url={creative.image_url} size={112} height={140} />
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-xs text-gray-500 dark:text-zinc-400">{caption}</span>
          <span className="flex flex-col gap-0.5">
            <span className="line-clamp-3 font-heading text-base font-semibold leading-snug wrap-break-word text-gray-900 dark:text-zinc-100">{title}</span>
            {context && <span className="text-xs text-gray-500 dark:text-zinc-400">{context}</span>}
          </span>
          <CreativeSummaryLabelsOS creative={creative} coverageEnd={coverageEnd} />
        </span>
      </span>
      {cost !== null && typical !== null && (
        <span className="flex w-full flex-col gap-1.5">
          <span className="text-sm text-gray-600 dark:text-zinc-300">
            <span className="font-semibold text-gray-900 dark:text-zinc-100">{creativeCostGap(cost, typical)} typical</span> {names.per}
          </span>
          <CostBar label="This ad" value={cost} largest={Math.max(cost, typical)} tone={creative.rating === "weak" ? "bg-merah" : "bg-viz-1"} />
          <CostBar label="Typical" value={typical} largest={Math.max(cost, typical)} tone="bg-viz-other" />
        </span>
      )}
      <span className="flex w-full flex-wrap gap-x-6 gap-y-2">
        {figures.map((figure) => (
          <span key={figure.label} className="flex flex-col">
            <span className="font-heading text-base font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{figure.value}</span>
            <span className="text-xs text-gray-500 dark:text-zinc-400">{figure.label}</span>
          </span>
        ))}
      </span>
    </AppButton>
  );
}

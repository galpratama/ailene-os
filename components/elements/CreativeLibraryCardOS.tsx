import type { CreativeBenchmark, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import AdThumbnailOS from "@/components/elements/AdThumbnailOS";
import CreativeRatingLabelOS from "@/components/labels/CreativeRatingLabelOS";
import CreativeReviewLabelOS from "@/components/labels/CreativeReviewLabelOS";
import Label from "@/components/labels/Label";
import { creativeRatingReason, creativeResultLabels, creativeSqls } from "@/lib/creatives";
import { count, gtmMediaKindLabels, money, percent, revenuePeriodLabel } from "@/lib/revenue";
import { ChevronRight, Images, Play } from "lucide-react";

type Metric = { label: string; value: string; typical?: string };

// One ad in the library: the creative, its rating and why, and the figures behind it.
export default function CreativeLibraryCardOS({
  creative,
  benchmark,
  coverageStart,
  onOpen,
}: {
  creative: LibraryCreative;
  benchmark: CreativeBenchmark | undefined;
  coverageStart: string | null;
  onOpen: () => void;
}) {
  const name = creative.ad_name ?? creative.ad_id;
  const delivered = creative.rating !== "no_data";
  const typical = (value: number | null | undefined, digits: number) => (value === null || value === undefined ? undefined : `typical ${percent(value, digits)}`);
  const metrics: Metric[] = [
    { label: "Spend", value: money(creative.spend_idr) },
    creative.rating === "other_goal" ? { label: "Impressions", value: count(creative.impressions) } : { label: creativeResultLabels[benchmark?.result ?? "lead"].short, value: count(creative.results) },
    { label: "SQL in OS", value: count(creativeSqls(creative)) },
    { label: "Link CTR", value: percent(creative.link_ctr, 1), typical: typical(benchmark?.link_ctr, 1) },
    ...(creative.format === "video"
      ? [
          { label: "Hook rate", value: percent(creative.hook_rate, 1), typical: typical(benchmark?.hook_rate, 1) },
          { label: "Hold rate", value: percent(creative.hold_rate, 1), typical: typical(benchmark?.hold_rate, 1) },
        ]
      : [
          { label: "Link clicks", value: count(creative.link_clicks) },
          { label: "Cost per SQL", value: money(creative.cost_per_sql_idr) },
        ]),
  ];

  return (
    <li className="relative flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-card-bg p-4 transition-colors hover:border-claude">
      {/* The whole card opens the detail; the overlay keeps the card's markup out of the button. */}
      <AppButton type="button" variant="bare" size="bare" className="absolute inset-0 rounded-xl" onClick={onOpen}>
        <span className="sr-only">Open detail for {name}</span>
      </AppButton>
      <div className="flex min-w-0 gap-3">
        <div className="relative shrink-0 self-start">
          <AdThumbnailOS url={creative.image_url} size={104} height={130} />
          {creative.format === "video" && (
            <span aria-hidden="true" className="absolute inset-0 m-auto flex size-10 items-center justify-center rounded-full bg-black/60 text-white">
              <Play size={18} className="translate-x-px fill-current" />
            </span>
          )}
          {creative.slides.length > 1 && (
            <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold tabular-nums text-white">
              <Images size={12} aria-hidden="true" /> {creative.slides.length}
              <span className="sr-only">slides</span>
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            <CreativeRatingLabelOS rating={creative.rating} />
            <Label variant={creative.active ? "hijau" : "gray"}>{creative.active ? "Active" : "Paused"}</Label>
            {creative.running_expired_promo && <Label variant="oranye">Expired promo</Label>}
          </div>
          <h3 className="line-clamp-3 text-sm font-medium wrap-break-word text-gray-900 dark:text-zinc-100" title={name}>
            {name}
          </h3>
          <p className="text-xs text-gray-500 dark:text-zinc-400">
            {gtmMediaKindLabels[creative.kind]}
            {creative.format ? ` · ${creative.format}` : ""}
            {creative.format === "video" && creative.video_seconds ? ` ${Math.round(creative.video_seconds)} s` : ""}
          </p>
          {creative.first_date && creative.last_date && <p className="text-xs text-gray-500 dark:text-zinc-400">{revenuePeriodLabel(creative.first_date, creative.last_date)}</p>}
        </div>
      </div>
      <p className="text-sm leading-relaxed text-gray-700 dark:text-zinc-300">{creativeRatingReason(creative, benchmark, coverageStart)}</p>
      {creative.review && (
        <p className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-zinc-400">
          Team review <CreativeReviewLabelOS verdict={creative.review.verdict} />
        </p>
      )}
      {delivered && (
        <dl className="grid grid-cols-3 gap-x-2 gap-y-2 text-xs">
          {metrics.map((metric) => (
            <div key={metric.label} className="min-w-0">
              <dt className="text-gray-500 dark:text-zinc-400">{metric.label}</dt>
              <dd className="font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{metric.value}</dd>
              {metric.typical && <dd className="tabular-nums text-gray-500 dark:text-zinc-400">{metric.typical}</dd>}
            </div>
          ))}
        </dl>
      )}
      <p className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-claude dark:text-lime-bright" aria-hidden="true">
        {creative.format === "video" ? "Putar video dan lihat detail" : creative.slides.length > 1 ? "Lihat semua slide dan detail" : "Lihat detail"} <ChevronRight size={12} />
      </p>
    </li>
  );
}

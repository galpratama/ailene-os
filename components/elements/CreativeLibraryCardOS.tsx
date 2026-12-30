import type { CreativeBenchmark, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import CreativeCompareToggleOS from "@/components/buttons/CreativeCompareToggleOS";
import AdThumbnailOS from "@/components/elements/AdThumbnailOS";
import CreativeRatingLabelOS from "@/components/labels/CreativeRatingLabelOS";
import CreativeReviewLabelOS from "@/components/labels/CreativeReviewLabelOS";
import CreativeRunningLabelOS from "@/components/labels/CreativeRunningLabelOS";
import Label from "@/components/labels/Label";
import { creativeRatingReason, creativeTitle, isRunning } from "@/lib/creatives";
import { gtmMediaKindLabels, revenuePeriodLabel } from "@/lib/revenue";
import { ChevronRight, Images, Play } from "lucide-react";

// One ad in the library: the creative first, then its rating and why; the figures live in the detail and the table.
export default function CreativeLibraryCardOS({
  creative,
  benchmark,
  coverageStart,
  coverageEnd,
  compared,
  compareDisabled,
  onCompare,
  onOpen,
}: {
  creative: LibraryCreative;
  benchmark: CreativeBenchmark | undefined;
  coverageStart: string | null;
  coverageEnd: string | null;
  compared: boolean;
  compareDisabled: boolean;
  onCompare: () => void;
  onOpen: () => void;
}) {
  const name = creative.ad_name ?? creative.ad_id;
  const { title, context } = creativeTitle(creative);

  return (
    <li className="relative flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-card-bg p-3 transition-colors hover:border-claude">
      {/* The whole card opens the detail; the overlay keeps the card's markup out of the button. */}
      <AppButton type="button" variant="bare" size="bare" className="absolute inset-0 z-1 rounded-xl" onClick={onOpen}>
        <span className="sr-only">Open detail for {name}</span>
      </AppButton>
      <div className="relative">
        <AdThumbnailOS url={creative.image_url} fill />
        {creative.format === "video" && (
          <span aria-hidden="true" className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-black/60 text-white">
            <Play size={24} className="translate-x-px fill-current" />
          </span>
        )}
        {creative.slides.length > 1 && (
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
            <Images size={14} aria-hidden="true" /> {creative.slides.length}
            <span className="sr-only">slides</span>
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <CreativeRatingLabelOS rating={creative.rating} />
        <CreativeRunningLabelOS running={isRunning(creative, coverageEnd)} />
        {creative.running_expired_promo && <Label variant="oranye">Expired promo</Label>}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="line-clamp-2 text-sm font-medium wrap-break-word text-gray-900 dark:text-zinc-100" title={name}>
          {title}
        </h3>
        {context && <p className="text-xs text-gray-500 dark:text-zinc-400">{context}</p>}
        <p className="text-xs text-gray-500 dark:text-zinc-400">
          {gtmMediaKindLabels[creative.kind]}
          {creative.format ? ` · ${creative.format}` : ""}
          {creative.format === "video" && creative.video_seconds ? ` ${Math.round(creative.video_seconds)} s` : ""}
        </p>
        {creative.first_date && creative.last_date && <p className="text-xs text-gray-500 dark:text-zinc-400">{revenuePeriodLabel(creative.first_date, creative.last_date)}</p>}
      </div>
      <p className="text-sm leading-relaxed text-gray-700 dark:text-zinc-300">{creativeRatingReason(creative, benchmark, coverageStart)}</p>
      {creative.review && (
        <p className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-zinc-400">
          Team review <CreativeReviewLabelOS verdict={creative.review.verdict} />
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1 text-xs font-medium text-claude dark:text-lime-bright" aria-hidden="true">
          {creative.format === "video" ? "Putar video dan lihat detail" : creative.slides.length > 1 ? "Lihat semua slide dan detail" : "Lihat detail"} <ChevronRight size={12} />
        </p>
        <CreativeCompareToggleOS name={name} compared={compared} disabled={compareDisabled} className="relative z-2 max-sm:h-11" onToggle={onCompare} />
      </div>
    </li>
  );
}

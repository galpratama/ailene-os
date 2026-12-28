import type { CreativeBenchmark, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import CreativeMediaOS from "@/components/elements/CreativeMediaOS";
import CreativeRatingLabelOS from "@/components/labels/CreativeRatingLabelOS";
import CreativeReviewLabelOS from "@/components/labels/CreativeReviewLabelOS";
import { creativeRatingReason, creativeReviewTraits } from "@/lib/creatives";
import { shortDate } from "@/lib/revenue";
import { ExternalLink } from "lucide-react";

// Opens an ad's detail with the creative itself, then the calculated rating next to the team's own review, which can disagree.
export default function CreativeVerdictOS({ creative, benchmark, coverageStart }: { creative: LibraryCreative; benchmark: CreativeBenchmark | undefined; coverageStart: string | null }) {
  const { review } = creative;
  const traits = creativeReviewTraits(review);

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-line p-4 text-sm leading-relaxed text-gray-700 md:flex-row dark:text-zinc-300">
      <CreativeMediaOS creative={creative} />
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Rating</h3>
            <CreativeRatingLabelOS rating={creative.rating} />
          </div>
          <p>{creativeRatingReason(creative, benchmark, coverageStart)}</p>
          {creative.preview_url && (
            <AppButton variant="textLink" size="textLink" className="w-fit dark:text-lime-bright" href={creative.preview_url}>
              Open on Meta <ExternalLink size={12} aria-hidden="true" />
            </AppButton>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Team review</h3>
            <CreativeReviewLabelOS verdict={review?.verdict ?? null} />
          </div>
          {review?.note && <p>{review.note}</p>}
          {traits.length > 0 && <p className="text-xs text-gray-500 dark:text-zinc-400">{traits.join(" · ")}</p>}
          {review?.reviewed_on && <p className="text-xs text-gray-500 dark:text-zinc-400">Reviewed {shortDate(review.reviewed_on)}</p>}
        </div>
        {creative.primary_text && (
          <div className="flex flex-col gap-1.5">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Ad copy</h3>
            <p className="max-w-prose whitespace-pre-line">{creative.primary_text}</p>
          </div>
        )}
      </div>
    </div>
  );
}

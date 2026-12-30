import type { LibraryCreative } from "@/apis/revenue";
import CreativeRatingLabelOS from "@/components/labels/CreativeRatingLabelOS";
import CreativeReviewLabelOS from "@/components/labels/CreativeReviewLabelOS";
import CreativeRunningLabelOS from "@/components/labels/CreativeRunningLabelOS";
import { isRunning, reviewDiffers } from "@/lib/creatives";

// The rating, whether the ad still runs, and the staff verdict only when it disagrees with the rating.
export default function CreativeSummaryLabelsOS({ creative, coverageEnd }: { creative: LibraryCreative; coverageEnd: string | null }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      <CreativeRatingLabelOS rating={creative.rating} />
      <CreativeRunningLabelOS running={isRunning(creative, coverageEnd)} />
      {creative.review && reviewDiffers(creative) && <CreativeReviewLabelOS verdict={creative.review.verdict} prefix="Team:" />}
    </span>
  );
}

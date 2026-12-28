import type { CreativeRating } from "@/apis/revenue";
import Label, { type LabelVariant } from "@/components/labels/Label";
import { creativeRatingLabels } from "@/lib/creatives";

const variants: Record<CreativeRating, LabelVariant> = { good: "hijau", average: "biru", weak: "merah", too_early: "kuning", other_goal: "ungu", no_data: "gray" };

// The rating calculated from cost per result, separate from the staff verdict in CreativeReviewLabelOS.
export default function CreativeRatingLabelOS({ rating }: { rating: CreativeRating }) {
  return <Label variant={variants[rating]}>{creativeRatingLabels[rating]}</Label>;
}

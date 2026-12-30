import type { GtmCreativeVerdict } from "@/apis/revenue";
import Label, { type LabelVariant } from "@/components/labels/Label";

const verdicts: Record<GtmCreativeVerdict, { variant: LabelVariant; label: string }> = {
  winning: { variant: "hijau", label: "Winning" },
  promising: { variant: "biru", label: "Promising" },
  weak: { variant: "merah", label: "Weak" },
  unread: { variant: "kuning", label: "Too early to call" },
};

// The staff verdict stored in the marketing warehouse, separate from the spend-based AdVerdictLabelOS.
export default function CreativeReviewLabelOS({ verdict, prefix }: { verdict: GtmCreativeVerdict | null; prefix?: string }) {
  const style = verdict ? verdicts[verdict] : null;
  return (
    <Label variant={style?.variant ?? "gray"}>
      {prefix} {style?.label ?? "Not reviewed"}
    </Label>
  );
}

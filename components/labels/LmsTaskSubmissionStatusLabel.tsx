import type { LmsChapterTaskSubmission } from "@/apis/lms";
import Label from "@/components/labels/Label";

const statuses = {
  on_review: { label: "Needs review", variant: "kuning" },
  approved: { label: "Approved", variant: "hijau" },
  rejected: { label: "Rejected", variant: "merah" },
} as const;

export default function LmsTaskSubmissionStatusLabel({ status }: { status: LmsChapterTaskSubmission["status"] }) {
  const item = statuses[status];
  return <Label variant={item.variant}>{item.label}</Label>;
}

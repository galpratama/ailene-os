import Label, { type LabelVariant } from "@/components/labels/Label";
import { jakartaDate, type ManualQuotation } from "@/lib/quotation-engine";

const statuses: Record<
  ManualQuotation["status"] | "expired",
  { label: string; variant: LabelVariant }
> = {
  draft: { label: "Draft", variant: "gray" },
  sent: { label: "Terkirim", variant: "biru" },
  accepted: { label: "Diterima", variant: "hijau" },
  rejected: { label: "Ditolak", variant: "merah" },
  expired: { label: "Kedaluwarsa", variant: "kuning" },
};
export default function ManualQuotationStatusLabel({
  quotation,
}: {
  quotation: ManualQuotation;
}) {
  const status =
    quotation.status === "sent" && quotation.content.valid_until < jakartaDate()
      ? "expired"
      : quotation.status;
  const item = statuses[status];
  return <Label variant={item.variant}>{item.label}</Label>;
}

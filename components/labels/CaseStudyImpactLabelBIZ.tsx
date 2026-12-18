import Label from "@/components/labels/Label";

export default function CaseStudyImpactLabelBIZ({
  children,
}: {
  children: string;
}) {
  return (
    <Label
      variant="hijau"
      className="share !rounded-lg !border-0 !bg-v2-lime !text-v2-lime-ink !font-extrabold"
    >
      {children}
    </Label>
  );
}

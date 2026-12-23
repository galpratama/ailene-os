import Label, { LabelVariant } from "@/components/labels/Label";
import type { KnowledgeItemType } from "@/apis/knowledge";
import { FileCode2, LucideIcon, MessageSquareText } from "lucide-react";

const typeStyles: Record<
  KnowledgeItemType,
  { variant: LabelVariant; icon: LucideIcon; label: string }
> = {
  prompt: { variant: "biru", icon: MessageSquareText, label: "Prompt" },
  skill: { variant: "ungu", icon: FileCode2, label: "Skill" },
};

export default function KnowledgeTypeLabel({ type }: { type: KnowledgeItemType }) {
  const { variant, icon: Icon, label } = typeStyles[type];

  return (
    <Label variant={variant}>
      <Icon size={12} />
      {label}
    </Label>
  );
}

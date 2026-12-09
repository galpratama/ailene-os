import Label from "@/components/labels/Label";

export default function WhatsAppModeLabelOS({ mode }: { mode: "ai" | "human" }) {
  return <Label variant={mode === "ai" ? "hijau" : "gray"}>{mode === "ai" ? "AI Agent" : "Manual"}</Label>;
}

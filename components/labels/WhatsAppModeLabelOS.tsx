import Label from "@/components/labels/Label";
import { Bot, UserRound } from "lucide-react";

export default function WhatsAppModeLabelOS({ mode }: { mode: "ai" | "human" }) {
  return <Label variant={mode === "ai" ? "hijau" : "biru"}>{mode === "ai" ? <Bot size={12} aria-hidden="true" /> : <UserRound size={12} aria-hidden="true" />}{mode === "ai" ? "AI Agent" : "Manual"}</Label>;
}

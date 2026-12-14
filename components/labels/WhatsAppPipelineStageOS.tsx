"use client";

import { useWhatsAppSalesLink } from "@/hooks/useWhatsAppSalesLink";
import Label from "@/components/labels/Label";
import StageLabel from "@/components/labels/StageLabel";
import { Link2Off, Lock } from "lucide-react";

// A conversation's lead status, read from its linked pipeline stage; warns when no pipeline is linked.
export default function WhatsAppPipelineStageOS({ conversationId }: { conversationId: string }) {
  const link = useWhatsAppSalesLink(conversationId);
  if (link.isPending || link.isError) return null;
  if (!link.data) return <Label variant="kuning" className="max-w-full"><Link2Off size={12} aria-hidden="true" className="shrink-0" /><span className="truncate" title="Belum tersambung ke pipeline manapun">Belum tersambung ke pipeline manapun</span></Label>;
  if (!link.data.lead) return <Label variant="gray" className="max-w-full"><Lock size={12} aria-hidden="true" className="shrink-0" /><span className="truncate">Pipeline di luar akses</span></Label>;
  return <StageLabel stage={link.data.lead.stage_code} />;
}

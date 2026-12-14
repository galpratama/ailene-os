"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { WhatsAppLead } from "@/apis/whatsapp";
import { changeWhatsAppMode, getWhatsAppLead } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast } from "@/lib/toast";

// The open conversation's lead record and its AI/manual switch, shared by the chat header and the contact panel.
export function useWhatsAppLead(tenantId: string, conversationId: string) {
  const client = useQueryClient();
  const lead = useQuery({ queryKey: ["whatsapp", "lead", conversationId], queryFn: async () => requireApiData(await getWhatsAppLead(conversationId)) });
  const mode = useMutation({
    mutationFn: async (value: WhatsAppLead["mode"]) => requireApiData(await changeWhatsAppMode(conversationId, value)),
    onError: showErrorToast,
    onSuccess: () => { void client.invalidateQueries({ queryKey: ["whatsapp", "lead", conversationId] }); void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }); },
  });
  return { lead, mode };
}

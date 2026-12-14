"use client";

import { useQuery } from "@tanstack/react-query";
import { getWhatsAppSalesLink } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";

export const whatsAppSalesLinkKey = (conversationId: string) => ["whatsapp", "sales-link", conversationId];

// The Ailene OS pipeline a conversation is linked to, shared by the chat header and the lead sheet.
export function useWhatsAppSalesLink(conversationId: string) {
  return useQuery({ queryKey: whatsAppSalesLinkKey(conversationId), queryFn: async () => requireApiData(await getWhatsAppSalesLink(conversationId)).link });
}

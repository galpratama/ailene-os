"use client";

import { useEffect } from "react";
import { INBOX_WHATSAPP_URL } from "@/lib/site";

const REDIRECT_DELAY_MS = 1500;

export function leadWhatsAppUrl(text: string) {
  return `${INBOX_WHATSAPP_URL}?text=${encodeURIComponent(text)}`;
}

// Sends the visitor to the prefilled Ailene chat shortly after a lead is saved, leaving time for the success view and conversion tags.
export function useLeadWhatsAppRedirect(url: string | null) {
  useEffect(() => {
    if (!url) return;
    const timer = window.setTimeout(() => window.location.assign(url), REDIRECT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [url]);
}

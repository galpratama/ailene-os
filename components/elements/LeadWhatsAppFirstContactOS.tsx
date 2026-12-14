"use client";

import type { WhatsAppFirstContact } from "@/apis/sales";
import AppButton from "@/components/buttons/AppButton";
import { markWhatsAppFirstContactSent } from "@/lib/actions";
import { requireApiSuccess } from "@/lib/api-result";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, MessageCircle } from "lucide-react";

const statuses: Record<WhatsAppFirstContact["state"], string> = {
  not_requested: "Lead belum memberi izin dihubungi lewat WhatsApp.",
  invalid_phone: "Nomor WhatsApp dari form belum bisa dipakai. Hubungi lead lewat email.",
  ready: "Kirim pesan pembuka dari akun WhatsApp Business Ailene yang terhubung.",
  lookup_unavailable: "Riwayat chat belum bisa dicek. Periksa percakapan di WhatsApp Business sebelum mengirim.",
  waiting_reply: "Pesan pembuka sudah tercatat. Menunggu balasan lead.",
  inbound_received: "Pesan dari lead sudah masuk ke inbox.",
  existing_chat: "Percakapan sudah ada. Lihat riwayatnya sebelum menghubungi lead.",
};

export default function LeadWhatsAppFirstContactOS({
  contact,
  pipelineId,
}: {
  contact: WhatsAppFirstContact;
  pipelineId: number;
}) {
  const client = useQueryClient();
  const markSent = useMutation({
    mutationFn: async () => requireApiSuccess(await markWhatsAppFirstContactSent(pipelineId)),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["sales", "pipeline", pipelineId] });
      showSuccessToast("Kontak awal dicatat.");
    },
    onError: (error) => showErrorToast(error),
  });
  const { phone, message, conversation_id: conversationId } = contact;

  async function copyMessage(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      showSuccessToast("Pesan disalin.");
    } catch {
      showErrorToast("Pesan belum bisa disalin. Pilih teks pesan untuk menyalinnya.");
    }
  }

  return (
    <div className="grid gap-3 rounded-xl border bg-card-bg p-4">
      <div>
        <p className="text-sm font-semibold">Kontak awal via WhatsApp</p>
        <p role="status" className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
          {statuses[contact.state]} {contact.state === "inbound_received" && contact.mode === "human" && "Percakapan dalam mode manual."}
        </p>
      </div>
      {phone && message && (
        <>
          <p className="text-xs font-medium tabular-nums">Nomor dari form +{phone}</p>
          <p className="rounded-lg border border-line-soft px-3 py-2 text-sm">{message}</p>
          <div className="flex flex-wrap gap-2">
            <AppButton variant="secondary" size="sm" href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`}>
              <MessageCircle size={14} aria-hidden="true" /> Buka WhatsApp Business
            </AppButton>
            <AppButton type="button" variant="outline" size="sm" onClick={() => void copyMessage(message)}>
              <Copy size={14} aria-hidden="true" /> Salin untuk broadcast
            </AppButton>
            <AppButton type="button" variant="secondary" size="sm" disabled={markSent.isPending} onClick={() => markSent.mutate()}>
              {markSent.isPending ? "Mencatat…" : "Tandai sudah dikirim"}
            </AppButton>
          </div>
        </>
      )}
      {conversationId && (
        <AppButton className="justify-self-start" variant="secondary" size="sm" href={`/whatsapp/chat?conversation=${encodeURIComponent(conversationId)}`}>
          <MessageCircle size={14} aria-hidden="true" /> Buka chat di OS
        </AppButton>
      )}
    </div>
  );
}

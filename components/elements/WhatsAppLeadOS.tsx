"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { WhatsAppConversation, WhatsAppLead } from "@/apis/whatsapp";
import { updateWhatsAppLead } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useWhatsAppLead } from "@/hooks/useWhatsAppLead";
import AppButton from "@/components/buttons/AppButton";
import AppTextArea from "@/components/fields/AppTextArea";
import WhatsAppAvatarOS from "@/components/elements/WhatsAppAvatarOS";
import WhatsAppModeLabelOS from "@/components/labels/WhatsAppModeLabelOS";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import WhatsAppSalesLinkOS from "@/components/elements/WhatsAppSalesLinkOS";
import { Bot, Clock3, Hand, Loader2, Phone, Save } from "lucide-react";

// Lead detail sheet of the chat: who this is, who replies (AI or staff), the linked pipeline, and the WhatsApp note.
export default function WhatsAppLeadOS({ tenantId, conversation, hasActiveAgent }: { tenantId: string; conversation: WhatsAppConversation; hasActiveAgent: boolean }) {
  const { lead: query, mode } = useWhatsAppLead(tenantId, conversation.id);
  const name = conversation.full_name || conversation.phone_number;
  return <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
    <div className="flex items-center gap-3">
      <WhatsAppAvatarOS name={name} size="lg" />
      <div className="min-w-0 flex-1"><p className="truncate font-heading text-base font-semibold">{name}</p><p className="mt-0.5 inline-flex items-center gap-1 text-xs tabular-nums text-gray-500 dark:text-zinc-400"><Phone size={12} aria-hidden="true" />+{conversation.phone_number.replace(/^\+/, "")}</p></div>
      <p className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${conversation.window_expired ? "bg-kuning-t text-rating dark:bg-yellow-950/40" : "bg-hijau-t text-claude dark:bg-claude/20 dark:text-lime-bright"}`}><Clock3 size={11} aria-hidden="true" />{conversation.window_expired ? "Jendela 24 jam berakhir" : "Jendela terbuka"}</p>
    </div>
    <WhatsAppSalesLinkOS conversationId={conversation.id} />
    <hr className="border-line-soft" />
    {query.isPending ? <div role="status" aria-label="Memuat detail lead" className="space-y-3"><span className="block h-24 animate-pulse rounded-xl bg-line-soft motion-reduce:animate-none" /><span className="block h-40 animate-pulse rounded-xl bg-line-soft motion-reduce:animate-none" /></div> : query.isError ? <WhatsAppErrorOS error={query.error} onRetry={() => void query.refetch()} /> : <>
      <section aria-labelledby="wa-mode-title" className="space-y-3 rounded-xl border border-line p-3.5">
        <div className="flex items-center justify-between gap-2"><h3 id="wa-mode-title" className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">Mode balasan</h3><WhatsAppModeLabelOS mode={query.data.mode} /></div>
        <p className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">{query.data.mode === "ai" ? "AI agent membalas pesan baru otomatis. Ambil alih untuk membalas sendiri." : hasActiveAgent ? "Tim membalas manual. Kembalikan ke AI agar pesan baru dijawab otomatis." : "Tim membalas manual. Belum ada AI agent aktif di workspace ini."}</p>
        <AppButton variant={query.data.mode === "ai" ? "black" : "outline"} size="sm" className="w-full justify-center" disabled={mode.isPending || (query.data.mode === "human" && !hasActiveAgent)} title={!hasActiveAgent && query.data.mode === "human" ? "Workspace belum memiliki AI agent aktif" : undefined} onClick={() => mode.mutate(query.data.mode === "ai" ? "human" : "ai")}>{mode.isPending ? <Loader2 size={14} className="animate-spin" /> : query.data.mode === "ai" ? <Hand size={14} /> : <Bot size={14} />}{query.data.mode === "ai" ? "Ambil alih percakapan" : "Kembalikan ke AI"}</AppButton>
      </section>
      <LeadEditor key={query.data.updated_at} lead={query.data} tenantId={tenantId} />
    </>}
  </div>;
}

function LeadEditor({ lead, tenantId }: { lead: WhatsAppLead; tenantId: string }) {
  const client = useQueryClient();
  const [note, setNote] = useState(lead.note ?? "");
  const save = useMutation({ mutationFn: async () => requireApiData(await updateWhatsAppLead(lead.conv_id, { note: note || null })), onError: (error) => showErrorToast(error), onSuccess: () => { showSuccessToast("Catatan disimpan."); void client.invalidateQueries({ queryKey: ["whatsapp", "lead", lead.conv_id] }); void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }); } });
  const dirty = note !== (lead.note ?? "");
  return <form aria-labelledby="wa-note-title" className="space-y-3 rounded-xl border border-line p-3.5" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
    <h3 id="wa-note-title" className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">Catatan WhatsApp</h3>
    <AppTextArea textAreaId="wa-lead-note" aria-label="Catatan" placeholder="Kebutuhan, preferensi jadwal, atau konteks penting…" rows={4} value={note} onChange={(event) => setNote(event.target.value)} disabled={save.isPending} />
    {dirty && <div className="flex gap-2"><AppButton type="button" variant="secondary" size="sm" disabled={save.isPending} onClick={() => setNote(lead.note ?? "")}>Batalkan</AppButton><AppButton type="submit" size="sm" className="flex-1 justify-center" disabled={save.isPending}>{save.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}{save.isPending ? "Menyimpan…" : "Simpan"}</AppButton></div>}
  </form>;
}

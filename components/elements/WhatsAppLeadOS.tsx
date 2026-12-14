"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { WhatsAppConversation, WhatsAppLead, WhatsAppLeadStage } from "@/apis/whatsapp";
import { listWhatsAppLeadStages, updateWhatsAppLead } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useWhatsAppLead } from "@/hooks/useWhatsAppLead";
import AppButton from "@/components/buttons/AppButton";
import AppSelect from "@/components/fields/AppSelect";
import AppTextArea from "@/components/fields/AppTextArea";
import WhatsAppAvatarOS from "@/components/elements/WhatsAppAvatarOS";
import WhatsAppModeLabelOS from "@/components/labels/WhatsAppModeLabelOS";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import { Bot, Clock3, Hand, Loader2, Phone, Save, X } from "lucide-react";

// Contact side panel of the chat: who this is, who replies (AI or staff), and the lead's stage and note.
export default function WhatsAppLeadOS({ tenantId, conversation, hasActiveAgent, onClose }: { tenantId: string; conversation: WhatsAppConversation; hasActiveAgent: boolean; onClose: () => void }) {
  const { lead: query, mode } = useWhatsAppLead(tenantId, conversation.id);
  const name = conversation.full_name || conversation.phone_number;
  return <div className="flex h-full min-h-0 flex-col">
    <div className="flex shrink-0 items-center justify-between border-b border-line-soft px-4 py-3"><h3 className="text-sm font-semibold">Info kontak</h3><AppButton variant="secondary" size="iconSm" aria-label="Tutup info kontak" onClick={onClose}><X size={15} /></AppButton></div>
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <WhatsAppAvatarOS name={name} size="lg" />
        <div className="min-w-0 max-w-full"><p className="truncate font-heading text-base font-semibold">{name}</p><p className="mt-0.5 inline-flex items-center gap-1 text-xs tabular-nums text-gray-500 dark:text-zinc-400"><Phone size={12} aria-hidden="true" />+{conversation.phone_number.replace(/^\+/, "")}</p></div>
        <p className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${conversation.window_expired ? "bg-kuning-t text-rating dark:bg-yellow-950/40" : "bg-hijau-t text-claude dark:bg-claude/20 dark:text-lime-bright"}`}><Clock3 size={11} aria-hidden="true" />{conversation.window_expired ? "Jendela 24 jam berakhir" : "Jendela balasan terbuka"}</p>
      </div>
      {query.isPending ? <div role="status" aria-label="Memuat detail lead" className="space-y-3"><span className="block h-24 animate-pulse rounded-xl bg-line-soft motion-reduce:animate-none" /><span className="block h-40 animate-pulse rounded-xl bg-line-soft motion-reduce:animate-none" /></div> : query.isError ? <WhatsAppErrorOS error={query.error} onRetry={() => void query.refetch()} /> : <>
        <section aria-labelledby="wa-mode-title" className="space-y-3 rounded-xl border border-line p-3.5">
          <div className="flex items-center justify-between gap-2"><h4 id="wa-mode-title" className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">Mode balasan</h4><WhatsAppModeLabelOS mode={query.data.mode} /></div>
          <p className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">{query.data.mode === "ai" ? "AI agent membalas pesan baru otomatis. Ambil alih untuk membalas sendiri." : hasActiveAgent ? "Tim membalas manual. Kembalikan ke AI agar pesan baru dijawab otomatis." : "Tim membalas manual. Belum ada AI agent aktif di workspace ini."}</p>
          <AppButton variant={query.data.mode === "ai" ? "black" : "outline"} size="sm" className="w-full justify-center" disabled={mode.isPending || (query.data.mode === "human" && !hasActiveAgent)} title={!hasActiveAgent && query.data.mode === "human" ? "Workspace belum memiliki AI agent aktif" : undefined} onClick={() => mode.mutate(query.data.mode === "ai" ? "human" : "ai")}>{mode.isPending ? <Loader2 size={14} className="animate-spin" /> : query.data.mode === "ai" ? <Hand size={14} /> : <Bot size={14} />}{query.data.mode === "ai" ? "Ambil alih percakapan" : "Kembalikan ke AI"}</AppButton>
        </section>
        <LeadEditor key={query.data.updated_at} lead={query.data} tenantId={tenantId} />
      </>}
    </div>
  </div>;
}

function LeadEditor({ lead, tenantId }: { lead: WhatsAppLead; tenantId: string }) {
  const client = useQueryClient();
  const [stage, setStage] = useState(lead.stage_id);
  const [note, setNote] = useState(lead.note ?? "");
  const stages = useQuery({ queryKey: ["whatsapp", "stages", tenantId], queryFn: async () => {
    const result: WhatsAppLeadStage[] = [];
    let page = 1;
    while (true) { const data = requireApiData(await listWhatsAppLeadStages(page)); result.push(...data.list); if (page >= data.metapaging.total_page) break; page++; }
    return result;
  } });
  const save = useMutation({ mutationFn: async () => requireApiData(await updateWhatsAppLead(lead.conv_id, { ...(stage !== lead.stage_id ? { stage_id: stage } : {}), ...(note !== (lead.note ?? "") ? { note: note || null } : {}) })), onError: (error) => showErrorToast(error), onSuccess: () => { showSuccessToast("Detail lead disimpan."); void client.invalidateQueries({ queryKey: ["whatsapp", "lead", lead.conv_id] }); void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }); } });
  const options = stages.data?.map(({ id, name }) => ({ value: id, label: name })) ?? [];
  if (lead.stage_id && !options.some(({ value }) => value === lead.stage_id)) options.unshift({ value: lead.stage_id, label: lead.stage_name || "Stage saat ini" });
  const description = stages.data?.find(({ id }) => id === stage)?.description ?? (stage === lead.stage_id ? lead.stage_desc : null);
  const dirty = stage !== lead.stage_id || note !== (lead.note ?? "");
  return <form aria-labelledby="wa-lead-title" className="space-y-3 rounded-xl border border-line p-3.5" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
    <h4 id="wa-lead-title" className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">Detail lead</h4>
    <div className="space-y-1.5">
      <AppSelect selectId="wa-lead-stage" label="Tahap" placeholder="Belum ada tahap" value={stage} onChange={(value) => setStage(value ? String(value) : null)} options={[{ value: null, label: "Belum ada tahap" }, ...options]} disabled={stages.isPending || save.isPending} />
      {description && <p className="pl-1 text-xs leading-relaxed text-gray-500 dark:text-zinc-400">{description}</p>}
    </div>
    {stages.isError && <WhatsAppErrorOS error={stages.error} onRetry={() => void stages.refetch()} />}
    <AppTextArea textAreaId="wa-lead-note" label="Catatan" placeholder="Kebutuhan, preferensi jadwal, atau konteks penting…" rows={4} value={note} onChange={(event) => setNote(event.target.value)} disabled={save.isPending} />
    {dirty && <div className="flex gap-2"><AppButton type="button" variant="secondary" size="sm" disabled={save.isPending} onClick={() => { setStage(lead.stage_id); setNote(lead.note ?? ""); }}>Batalkan</AppButton><AppButton type="submit" size="sm" className="flex-1 justify-center" disabled={save.isPending}>{save.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}{save.isPending ? "Menyimpan…" : "Simpan"}</AppButton></div>}
  </form>;
}

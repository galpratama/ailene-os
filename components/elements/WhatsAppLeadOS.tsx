"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { WhatsAppLead, WhatsAppLeadStage } from "@/apis/whatsapp";
import { getWhatsAppLead, changeWhatsAppMode, listWhatsAppLeadStages, updateWhatsAppLead } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast } from "@/lib/toast";
import AppButton from "@/components/buttons/AppButton";
import AppSelect from "@/components/fields/AppSelect";
import AppTextArea from "@/components/fields/AppTextArea";
import WhatsAppModeLabelOS from "@/components/labels/WhatsAppModeLabelOS";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";

export default function WhatsAppLeadOS({ tenantId, conversationId, hasActiveAgent }: { tenantId: string; conversationId: string; hasActiveAgent: boolean }) {
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const query = useQuery({ queryKey: ["whatsapp", "lead", conversationId], queryFn: async () => requireApiData(await getWhatsAppLead(conversationId)) });
  const mode = useMutation({ mutationFn: async (value: WhatsAppLead["mode"]) => requireApiData(await changeWhatsAppMode(conversationId, value)), onError: showErrorToast, onSuccess: () => { void client.invalidateQueries({ queryKey: ["whatsapp", "lead", conversationId] }); void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }); } });
  return <div className="border-b border-line-soft px-4 py-2">
    {query.isPending ? <p className="text-xs text-gray-500">Memuat detail lead…</p> : query.isError ? <WhatsAppErrorOS error={query.error} onRetry={() => void query.refetch()} /> : <>
      <div className="flex flex-wrap items-center gap-2"><WhatsAppModeLabelOS mode={query.data.mode} />{query.data.stage_name && <span className="text-xs text-gray-500 dark:text-zinc-400">{query.data.stage_name}</span>}<div className="ml-auto flex gap-1"><AppButton variant="secondary" size="sm" onClick={() => setEditing(!editing)} aria-expanded={editing}>{editing ? "Tutup detail" : "Detail lead"}</AppButton><AppButton variant="outline" size="sm" disabled={mode.isPending || (query.data.mode === "human" && !hasActiveAgent)} title={!hasActiveAgent ? "Workspace belum memiliki AI agent aktif" : undefined} onClick={() => mode.mutate(query.data.mode === "ai" ? "human" : "ai")}>{query.data.mode === "ai" ? "Ambil alih" : "Aktifkan AI"}</AppButton></div></div>
      {editing && <LeadEditor key={query.data.updated_at} lead={query.data} tenantId={tenantId} onSaved={() => setEditing(false)} />}
    </>}
  </div>;
}

function LeadEditor({ lead, tenantId, onSaved }: { lead: WhatsAppLead; tenantId: string; onSaved: () => void }) {
  const client = useQueryClient();
  const [stage, setStage] = useState(lead.stage_id);
  const [note, setNote] = useState(lead.note ?? "");
  const stages = useQuery({ queryKey: ["whatsapp", "stages", tenantId], queryFn: async () => {
    const result: WhatsAppLeadStage[] = [];
    let page = 1;
    while (true) { const data = requireApiData(await listWhatsAppLeadStages(tenantId, page)); result.push(...data.list); if (page >= data.metapaging.total_page) break; page++; }
    return result;
  } });
  const save = useMutation({ mutationFn: async () => requireApiData(await updateWhatsAppLead(lead.conv_id, { ...(stage !== lead.stage_id ? { stage_id: stage } : {}), ...(note !== (lead.note ?? "") ? { note: note || null } : {}) })), onError: (error) => showErrorToast(error), onSuccess: () => { void client.invalidateQueries({ queryKey: ["whatsapp", "lead", lead.conv_id] }); void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }); onSaved(); } });
  const options = stages.data?.map(({ id, name }) => ({ value: id, label: name })) ?? [];
  if (lead.stage_id && !options.some(({ value }) => value === lead.stage_id)) options.unshift({ value: lead.stage_id, label: lead.stage_name || "Stage saat ini" });
  return <form className="mt-3 space-y-3 pb-2" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
    <AppSelect selectId="wa-lead-stage" label="Stage" placeholder="Belum ada stage" value={stage} onChange={(value) => setStage(value ? String(value) : null)} options={[{ value: null, label: "Belum ada stage" }, ...options]} disabled={stages.isPending || save.isPending} />
    {stages.isError && <WhatsAppErrorOS error={stages.error} onRetry={() => void stages.refetch()} />}
    <AppTextArea textAreaId="wa-lead-note" label="Catatan" rows={3} value={note} onChange={(event) => setNote(event.target.value)} disabled={save.isPending} />
    <AppButton type="submit" size="sm" disabled={save.isPending || (stage === lead.stage_id && note === (lead.note ?? ""))}>{save.isPending ? "Menyimpan…" : "Simpan perubahan"}</AppButton>
  </form>;
}

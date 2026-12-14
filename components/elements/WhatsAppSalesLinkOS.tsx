"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { WhatsAppSalesLead } from "@/apis/whatsapp";
import { deleteWhatsAppSalesLink, listWhatsAppSalesLinkCandidates, saveWhatsAppSalesLink } from "@/lib/actions";
import { requireApiData, requireApiSuccess } from "@/lib/api-result";
import { useWhatsAppSalesLink, whatsAppSalesLinkKey } from "@/hooks/useWhatsAppSalesLink";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import Label, { labelVariantStyle } from "@/components/labels/Label";
import StageLabel from "@/components/labels/StageLabel";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import { AlertTriangle, ArrowUpRight, Briefcase, Building2, Link2, Link2Off, Loader2, Lock, Phone, Repeat2, Search, UserRound } from "lucide-react";

const linkedFormat = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" });

// Links a WhatsApp conversation to an OS sales lead (pipeline): shows the link, or a search to pick one.
export default function WhatsAppSalesLinkOS({ conversationId }: { conversationId: string }) {
  const client = useQueryClient();
  const [picking, setPicking] = useState(false);
  const [confirmUnlink, setConfirmUnlink] = useState(false);
  const key = whatsAppSalesLinkKey(conversationId);
  const link = useWhatsAppSalesLink(conversationId);
  const refresh = () => client.invalidateQueries({ queryKey: key });
  const save = useMutation({
    mutationFn: async (pipelineId: number) => requireApiData(await saveWhatsAppSalesLink(conversationId, pipelineId)).link,
    onError: (error) => showErrorToast(error),
    onSuccess: (saved) => { client.setQueryData(key, saved); void refresh(); setPicking(false); showSuccessToast(`Percakapan dihubungkan ke ${saved?.lead?.company_name ?? "lead"}.`); },
  });
  const unlink = useMutation({
    mutationFn: async () => requireApiSuccess(await deleteWhatsAppSalesLink(conversationId)),
    onError: (error) => { setConfirmUnlink(false); showErrorToast(error); },
    onSuccess: () => { client.setQueryData(key, null); setConfirmUnlink(false); void refresh(); showSuccessToast("Tautan lead dilepas."); },
  });

  const lead = link.data?.lead;
  return <section aria-labelledby="wa-sales-link-title" className="space-y-3">
    <div className="flex items-center justify-between gap-2"><h3 id="wa-sales-link-title" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400"><Link2 size={13} aria-hidden="true" />Lead di Ailene OS</h3>{link.data && <Label variant="hijau">Terhubung</Label>}</div>
    {link.isPending ? <span role="status" aria-label="Memuat tautan lead" className="block h-28 animate-pulse rounded-xl bg-line-soft motion-reduce:animate-none" /> : link.isError ? <WhatsAppErrorOS error={link.error} onRetry={() => void link.refetch()} /> : <>
      {link.data && !lead && <div className="flex items-start gap-3 rounded-xl border border-line p-3.5 text-sm"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-zinc-400"><Lock size={16} aria-hidden="true" /></span><div><p className="font-medium">Terhubung ke lead di luar akses Anda</p><p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">Hanya pemilik lead atau timnya yang dapat melihat atau mengganti tautan ini.</p></div></div>}
      {lead && !picking && <div className="overflow-hidden rounded-xl border border-line">
        <div className="flex items-start gap-3 p-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-claude/10 text-claude dark:bg-claude/20 dark:text-lime-bright"><Building2 size={18} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{lead.company_name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5"><Label variant="biru">{lead.phase.toUpperCase()}</Label><StageLabel stage={lead.stage_code} /></div>
            <dl className="mt-2.5 space-y-1 text-xs text-gray-500 dark:text-zinc-400">
              {lead.contact_name && <div className="flex items-center gap-1.5"><dt className="sr-only">Kontak</dt><UserRound size={12} aria-hidden="true" /><dd className="truncate">{lead.contact_name}{lead.phone_match && <span className="ml-1 text-claude dark:text-lime-bright">· nomor cocok</span>}</dd></div>}
              {lead.sales_owner_name && <div className="flex items-center gap-1.5"><dt className="sr-only">Pemilik lead</dt><Briefcase size={12} aria-hidden="true" /><dd className="truncate">PIC {lead.sales_owner_name}</dd></div>}
            </dl>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line-soft bg-gray-50/70 px-3.5 py-2.5 dark:bg-zinc-900/50">
          <AppButton href={`/leads/${lead.phase}?pipeline=${lead.pipeline_id}`} variant="outline" size="sm"><ArrowUpRight size={13} />Buka lead</AppButton>
          <AppButton type="button" variant="secondary" size="sm" onClick={() => setPicking(true)}><Repeat2 size={13} />Ganti</AppButton>
          <AppButton type="button" variant="dangerGhost" size="sm" className="ml-auto" onClick={() => setConfirmUnlink(true)}><Link2Off size={13} />Lepas</AppButton>
        </div>
        {link.data?.linked_by_name && <p className="border-t border-line-soft px-3.5 py-2 text-[11px] text-gray-400 dark:text-zinc-500">Dihubungkan oleh {link.data.linked_by_name} · {linkedFormat.format(new Date(link.data.linked_at))}</p>}
      </div>}
      {!link.data && <div role="alert" className="flex items-start gap-3 rounded-xl border p-3.5" style={labelVariantStyle("kuning")}><AlertTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0" /><div><p className="text-sm font-semibold">Belum tersambung ke pipeline manapun</p><p className="mt-0.5 text-xs opacity-80">Status lead diambil dari stage pipeline. Hubungkan percakapan ini ke lead di bawah.</p></div></div>}
      {(!link.data || picking) && <LeadPicker conversationId={conversationId} currentId={lead?.pipeline_id} saving={save.isPending ? save.variables : undefined} onPick={(id) => save.mutate(id)} onCancel={link.data ? () => setPicking(false) : undefined} />}
    </>}
    <AlertConfirmationOS isOpen={confirmUnlink} onClose={() => { if (!unlink.isPending) setConfirmUnlink(false); }} onConfirm={() => unlink.mutate()} isPending={unlink.isPending} title="Lepas tautan lead?" message={`Percakapan ini tidak lagi terhubung ke ${lead?.company_name ?? "lead tersebut"}. Lead dan riwayat chat tetap tersimpan.`} confirmLabel="Lepas tautan" cancelLabel="Batal" destructive />
  </section>;
}

function LeadPicker({ conversationId, currentId, saving, onPick, onCancel }: { conversationId: string; currentId?: number; saving?: number; onPick: (id: number) => void; onCancel?: () => void }) {
  const [input, setInput] = useState("");
  const [keyword, setKeyword] = useState("");
  useEffect(() => { const timer = setTimeout(() => setKeyword(input.trim()), 300); return () => clearTimeout(timer); }, [input]);
  const candidates = useQuery({ queryKey: ["whatsapp", "sales-link", conversationId, "candidates", keyword], queryFn: async () => requireApiData(await listWhatsAppSalesLinkCandidates(conversationId, keyword)) });
  const list = candidates.data?.list ?? [];
  return <div className="space-y-2.5 rounded-xl border border-dashed border-line p-3">
    <p className="text-xs text-gray-500 dark:text-zinc-400">{onCancel ? "Pilih lead pengganti untuk percakapan ini." : "Cari lead yang sesuai dengan kontak ini."}</p>
    <AppInput inputId={`wa-link-search-${conversationId}`} type="search" icon={<Search size={14} />} aria-label="Cari lead" placeholder="Cari perusahaan atau nama kontak" value={input} onChange={(event) => setInput(event.target.value)} />
    {candidates.isPending ? <div role="status" aria-label="Memuat lead" className="space-y-1.5 animate-pulse motion-reduce:animate-none">{[0, 1, 2].map((index) => <span key={index} className="block h-12 rounded-lg bg-line-soft" />)}</div>
      : candidates.isError ? <WhatsAppErrorOS error={candidates.error} onRetry={() => void candidates.refetch()} />
      : !list.length ? <p className="px-1 py-4 text-center text-xs text-gray-500 dark:text-zinc-400">{keyword ? "Tidak ada lead yang cocok." : "Belum ada lead yang dapat Anda akses."}</p>
      : <ul className="max-h-72 space-y-1 overflow-y-auto">{list.map((lead) => <CandidateRow key={lead.pipeline_id} lead={lead} current={lead.pipeline_id === currentId} saving={saving === lead.pipeline_id} disabled={saving !== undefined} onPick={() => onPick(lead.pipeline_id)} />)}</ul>}
    {onCancel && <AppButton type="button" variant="secondary" size="sm" disabled={saving !== undefined} onClick={onCancel}>Batal</AppButton>}
  </div>;
}

function CandidateRow({ lead, current, saving, disabled, onPick }: { lead: WhatsAppSalesLead; current: boolean; saving: boolean; disabled: boolean; onPick: () => void }) {
  return <li className={`flex items-center gap-3 rounded-lg px-2.5 py-2 ${lead.phone_match ? "bg-hijau-t/60 dark:bg-claude/15" : "hover:bg-gray-50 dark:hover:bg-zinc-800/50"}`}>
    <div className="min-w-0 flex-1">
      <p className="flex items-center gap-1.5 text-sm font-medium"><span className="truncate">{lead.company_name}</span>{lead.phone_match && <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-card-bg px-1.5 py-0.5 text-[10px] font-semibold text-claude shadow-sm dark:text-lime-bright"><Phone size={9} aria-hidden="true" />Nomor cocok</span>}</p>
      <p className="mt-0.5 truncate text-[11px] text-gray-500 dark:text-zinc-400">{lead.phase.toUpperCase()} · {lead.stage_name}{lead.contact_name && ` · ${lead.contact_name}`}</p>
    </div>
    <AppButton type="button" variant={lead.phone_match ? "primary" : "outline"} size="sm" disabled={disabled || current} onClick={onPick} aria-label={`Hubungkan ke ${lead.company_name}`}>{saving ? <Loader2 size={13} className="animate-spin" /> : <Link2 size={13} />}{current ? "Terhubung" : "Hubungkan"}</AppButton>
  </li>;
}

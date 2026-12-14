"use client";

import type { WhatsAppAgent, WhatsAppAgentKnowledge } from "@/apis/whatsapp";
import AppButton from "@/components/buttons/AppButton";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import AgentKnowledgeFormOS from "@/components/forms/AgentKnowledgeFormOS";
import AgentStatusLabelOS from "@/components/labels/AgentStatusLabelOS";
import AgentKnowledgeMeterOS from "@/components/elements/AgentKnowledgeMeterOS";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import { listWhatsAppAgentKnowledge } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, FileText, Link2, Pencil, Plus } from "lucide-react";
import { useCallback, useState } from "react";

export default function AgentKnowledgeSettingsOS({ agent, onDirtyChange, onSavingChange }: { agent: WhatsAppAgent; onDirtyChange: (dirty: boolean) => void; onSavingChange: (saving: boolean) => void }) {
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<WhatsAppAgentKnowledge | null | undefined>(undefined);
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const changed = useCallback((value: boolean) => { setDirty(value); onDirtyChange(value); }, [onDirtyChange]);
  const query = useQuery({ queryKey: ["whatsapp", "agents", "knowledge", agent.id, page], queryFn: async () => requireApiData(await listWhatsAppAgentKnowledge(agent.id, page)), enabled: !!agent.id, refetchOnWindowFocus: false });
  function close() { if (dirty) setDiscard(true); else setEditor(undefined); }
  if (editor !== undefined) return <>
    <AgentKnowledgeFormOS agent={agent} source={editor} onClose={close} onSaved={() => setEditor(undefined)} onDirtyChange={changed} onSavingChange={onSavingChange} />
    <AlertConfirmationOS isOpen={discard} onClose={() => setDiscard(false)} onConfirm={() => { setDiscard(false); setEditor(undefined); }} title="Buang perubahan knowledge?" message="Perubahan yang belum disimpan akan hilang." confirmLabel="Buang perubahan" cancelLabel="Lanjut edit" destructive />
  </>;
  const updated = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" });
  return <div className="grid gap-5 pt-4">
    <div className="grid gap-4 rounded-xl border border-line-soft bg-gray-50 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end dark:bg-zinc-900/60">
      <div className="min-w-0 space-y-3">
        <div><h3 className="text-sm font-semibold">Knowledge agent</h3><p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">Fakta layanan dan konteks yang membantu agent menjawab dengan tepat. Hanya knowledge aktif yang dipakai.</p></div>
        <AgentKnowledgeMeterOS used={agent.knowledge_characters} />
      </div>
      <AppButton type="button" variant="primary" size="md" onClick={() => setEditor(null)}><Plus size={14} /> Tambah knowledge</AppButton>
    </div>
    {query.isPending && <div role="status" aria-label="Memuat knowledge" className="grid gap-2 animate-pulse motion-reduce:animate-none">{[0, 1, 2].map((index) => <span key={index} className="block h-20 rounded-xl bg-line-soft" />)}</div>}
    {query.isError && <WhatsAppErrorOS error={query.error} onRetry={() => void query.refetch()} />}
    {query.data && <>
      {query.data.list.length === 0 ? <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-line px-6 py-12 text-center"><span className="flex size-12 items-center justify-center rounded-xl bg-claude/10 text-claude dark:bg-claude/20 dark:text-lime-bright"><BookOpen size={22} aria-hidden="true" /></span><p className="mt-1 text-sm font-semibold">Belum ada knowledge</p><p className="max-w-sm text-xs text-gray-500 dark:text-zinc-400">Tambahkan informasi layanan, harga umum, atau FAQ Ailene agar jawaban agent lebih akurat.</p><AppButton type="button" variant="outline" size="sm" className="mt-2" onClick={() => setEditor(null)}><Plus size={14} />Tambah knowledge pertama</AppButton></div> : <ul className="grid gap-2">
        {query.data.list.map((source) => {
          const Icon = source.kind === "text" ? FileText : Link2;
          const active = source.status === "active";
          return <li key={source.id} className={`group flex items-start gap-3.5 rounded-xl border border-line p-4 transition-colors hover:border-claude/40 ${active ? "" : "bg-gray-50/60 dark:bg-zinc-900/40"}`}>
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${active ? "bg-claude/10 text-claude dark:bg-claude/20 dark:text-lime-bright" : "bg-gray-100 text-gray-400 dark:bg-zinc-800 dark:text-zinc-500"}`}><Icon size={16} aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-semibold">{source.title}</p><AgentStatusLabelOS active={active} /></div>
              <p className="mt-1 line-clamp-2 whitespace-pre-line text-xs leading-relaxed text-gray-500 dark:text-zinc-400">{source.content || "Belum ada isi konteks."}</p>
              <p className="mt-2 text-[11px] tabular-nums text-gray-400 dark:text-zinc-500">{(source.content?.length ?? 0).toLocaleString("id-ID")} karakter · diperbarui {updated.format(new Date(source.updated_at))}</p>
            </div>
            <AppButton type="button" variant="outline" size="sm" aria-label={`Edit ${source.title}`} onClick={() => setEditor(source)}><Pencil size={13} />Edit</AppButton>
          </li>;
        })}
      </ul>}
      {query.data.metapaging.total_page > 1 && <div className="flex items-center justify-between gap-3"><p className="text-xs tabular-nums text-gray-500">Halaman {page} / {query.data.metapaging.total_page}</p><div className="flex gap-2"><AppButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</AppButton><AppButton variant="secondary" size="sm" disabled={page >= query.data.metapaging.total_page} onClick={() => setPage(page + 1)}>Berikutnya</AppButton></div></div>}
    </>}
  </div>;
}

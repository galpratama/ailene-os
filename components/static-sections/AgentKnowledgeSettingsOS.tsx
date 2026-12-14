"use client";

import type { WhatsAppAgent, WhatsAppAgentKnowledge } from "@/apis/whatsapp";
import AppButton from "@/components/buttons/AppButton";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import AgentKnowledgeFormOS from "@/components/forms/AgentKnowledgeFormOS";
import AgentStatusLabelOS from "@/components/labels/AgentStatusLabelOS";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import { listWhatsAppAgentKnowledge } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { AGENT_KNOWLEDGE_LIMIT } from "@/lib/whatsapp-agent";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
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
  return <div className="grid gap-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h3 className="font-semibold">Knowledge agent</h3><p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">Fakta layanan dan konteks yang membantu agent menjawab dengan tepat.</p><p className="mt-2 text-xs tabular-nums text-gray-500 dark:text-zinc-400">Konteks aktif: {agent.knowledge_characters.toLocaleString("id-ID")} / {AGENT_KNOWLEDGE_LIMIT.toLocaleString("id-ID")} karakter</p></div>
      <AppButton type="button" variant="secondary" size="sm" onClick={() => setEditor(null)}><Plus size={14} /> Tambah knowledge</AppButton>
    </div>
    {query.isPending && <p role="status" className="flex items-center gap-2 py-6 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> Memuat knowledge…</p>}
    {query.isError && <WhatsAppErrorOS error={query.error} onRetry={() => void query.refetch()} />}
    {query.data && <>
      <div className="divide-y divide-line-soft rounded-xl border">
        {query.data.list.length === 0 && <p className="px-4 py-8 text-sm text-gray-500 dark:text-zinc-400">Belum ada knowledge. Tambahkan informasi layanan dan konteks Ailene.</p>}
        {query.data.list.map((source) => <div key={source.id} className="flex items-center justify-between gap-4 p-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-medium">{source.title}</p><AgentStatusLabelOS active={source.status === "active"} /></div><p className="mt-1 line-clamp-2 whitespace-pre-line text-xs text-gray-500 dark:text-zinc-400">{source.content || "Belum ada isi konteks."}</p></div><AppButton type="button" variant="secondary" size="sm" onClick={() => setEditor(source)}>Edit</AppButton></div>)}
      </div>
      {query.data.metapaging.total_page > 1 && <div className="flex items-center justify-between gap-3"><p className="text-xs text-gray-500">Halaman {page} / {query.data.metapaging.total_page}</p><div className="flex gap-2"><AppButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</AppButton><AppButton variant="secondary" size="sm" disabled={page >= query.data.metapaging.total_page} onClick={() => setPage(page + 1)}>Berikutnya</AppButton></div></div>}
    </>}
  </div>;
}

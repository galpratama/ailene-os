"use client";

import AppButton from "@/components/buttons/AppButton";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import AppInput from "@/components/fields/AppInput";
import AgentSettingsFormOS from "@/components/forms/AgentSettingsFormOS";
import AgentStatusLabelOS from "@/components/labels/AgentStatusLabelOS";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import AgentKnowledgeSettingsOS from "@/components/static-sections/AgentKnowledgeSettingsOS";
import { useSession } from "@/contexts/SessionContext";
import { createWhatsAppAgent, getWhatsAppAgent, listWhatsAppAgents, selectActiveWhatsAppAgent } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bot, Loader2, Pause, Play, Plus, RefreshCw } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

type Tab = "configuration" | "knowledge";
type Navigation = { id: string } | { tab: Tab };

export default function AgentSettingsPageOS({ sessionToken }: { sessionToken: string }) {
  const session = useSession();
  const allowed = session?.role === "administrator";
  const enabled = !!sessionToken && allowed;
  const client = useQueryClient();
  const [input, setInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [tab, setTab] = useState<Tab>("configuration");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<Navigation | null>(null);
  const [confirmStatus, setConfirmStatus] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setKeyword(input.trim()), 300); return () => clearTimeout(timer); }, [input]);
  const list = useQuery({ queryKey: ["whatsapp", "agents", "list", keyword, page], queryFn: async () => requireApiData(await listWhatsAppAgents(page, keyword)), enabled, refetchOnWindowFocus: false });
  const id = selectedId ?? list.data?.list[0]?.id ?? null;
  const details = useQuery({ queryKey: ["whatsapp", "agents", "details", id], queryFn: async () => requireApiData(await getWhatsAppAgent(id!)), enabled: enabled && !!id, refetchOnWindowFocus: false });
  const agent = details.data;
  const create = useMutation({
    mutationFn: async () => requireApiData(await createWhatsAppAgent(name.trim())),
    onError: (error) => showErrorToast(error),
    onSuccess: async (created) => {
      setName(""); setSelectedId(created.id); setTab("configuration"); setInput(""); setPage(1);
      client.setQueryData(["whatsapp", "agents", "details", created.id], created);
      await client.invalidateQueries({ queryKey: ["whatsapp", "agents"] });
      showSuccessToast("Draft agent dibuat. Lengkapi pengaturannya sebelum diaktifkan.");
    },
  });
  const status = useMutation({
    mutationFn: async () => requireApiData(await selectActiveWhatsAppAgent({ id: agent!.is_active ? null : agent!.id, config_version: agent!.config_version, expected_active_agent_id: list.data!.active_agent_id })),
    onError: (error) => { showErrorToast(error); setConfirmStatus(false); void client.invalidateQueries({ queryKey: ["whatsapp", "agents"] }); },
    onSuccess: async (result) => {
      setConfirmStatus(false);
      await Promise.all([client.invalidateQueries({ queryKey: ["whatsapp", "agents"] }), client.invalidateQueries({ queryKey: ["whatsapp", "workspace"] }), client.invalidateQueries({ queryKey: ["whatsapp", "conversations"] })]);
      showSuccessToast(result.active_agent_id ? "Agent diaktifkan untuk Ailene." : "Balasan AI Ailene dinonaktifkan.");
    },
  });
  function navigate(next: Navigation) {
    if (saving || status.isPending || create.isPending) return;
    if (("id" in next && next.id === id) || ("tab" in next && next.tab === tab)) return;
    if (dirty) { setPendingNavigation(next); return; }
    applyNavigation(next);
  }
  function applyNavigation(next: Navigation) {
    if ("id" in next) { setSelectedId(next.id); setTab("configuration"); } else setTab(next.tab);
    setDirty(false); setPendingNavigation(null);
  }
  function submit(event: FormEvent) { event.preventDefault(); if (name.trim() && !dirty && !saving && !status.isPending && !create.isPending) create.mutate(); }
  if (!allowed) return <div className="grid gap-4 p-6"><h1 className="text-xl font-semibold">AI Agents</h1><p className="text-sm text-gray-500">Pengaturan agent hanya dapat diakses administrator.</p><AppButton href="/settings" variant="secondary" size="sm" className="w-fit">Kembali ke Settings</AppButton></div>;
  return <div className="grid gap-5 px-4 py-6 text-gray-900 sm:px-8 dark:text-zinc-100">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="flex items-center gap-2 text-xl font-semibold"><Bot size={22} /> AI Agents</h1><p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">Atur asisten WhatsApp Ailene untuk membantu penjadwalan first meeting.</p></div><AppButton href="/settings" variant="secondary" size="sm"><ArrowLeft size={14} /> Settings</AppButton></header>
    <div className="grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="grid gap-4 rounded-xl border bg-card-bg p-4">
        <AppInput inputId="agent-search" label="Agent Ailene" placeholder="Cari agent…" value={input} onChange={(event) => { setInput(event.target.value); setPage(1); }} />
        {list.isPending && <p role="status" className="flex items-center gap-2 text-sm text-gray-500"><Loader2 size={15} className="animate-spin" /> Memuat agent…</p>}
        {list.isError && <WhatsAppErrorOS error={list.error} onRetry={() => void list.refetch()} />}
        {list.data && <>
          <div className="grid gap-2">{list.data.list.map((entry) => <AppButton key={entry.id} type="button" variant={entry.id === id ? "primary" : "secondary"} size="sm" className="h-auto min-h-10 justify-between gap-2 py-2.5 text-left" aria-current={entry.id === id ? "true" : undefined} onClick={() => navigate({ id: entry.id })}><span className="min-w-0 truncate">{entry.name}</span>{entry.is_active && <span className="shrink-0 text-xs">Aktif</span>}</AppButton>)}{list.data.list.length === 0 && <p className="py-3 text-sm text-gray-500">{keyword ? "Agent tidak ditemukan." : "Belum ada agent."}</p>}</div>
          {list.data.metapaging.total_page > 1 && <div className="flex justify-between gap-2"><AppButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</AppButton><AppButton variant="secondary" size="sm" disabled={page >= list.data.metapaging.total_page} onClick={() => setPage(page + 1)}>Berikutnya</AppButton></div>}
          <p className="text-xs text-gray-500 dark:text-zinc-400">{list.data.active_agent_id ? "Satu agent sedang aktif untuk workspace Ailene." : "Balasan AI Ailene saat ini nonaktif."}</p>
        </>}
        <form onSubmit={submit} className="grid gap-2 border-t border-line-soft pt-4"><AppInput inputId="new-agent-name" label="Buat draft agent" placeholder="Nama agent baru" value={name} characterLength={100} disabled={create.isPending} onChange={(event) => setName(event.target.value)} /><AppButton type="submit" variant="secondary" size="sm" disabled={!name.trim() || dirty || create.isPending}>{create.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Buat agent</AppButton></form>
      </aside>
      <section className="min-w-0 rounded-xl border bg-card-bg p-4 sm:p-6">
        {!id && !list.isPending && <div className="grid gap-2 py-12 text-center"><Bot size={30} className="mx-auto text-gray-400" /><h2 className="font-semibold">Pilih atau buat agent</h2><p className="text-sm text-gray-500">Agent baru disimpan sebagai draft dan tidak langsung membalas pesan.</p></div>}
        {id && details.isPending && <p role="status" className="flex items-center gap-2 py-12 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> Memuat pengaturan…</p>}
        {details.isError && <WhatsAppErrorOS error={details.error} onRetry={() => void details.refetch()} />}
        {agent && <>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{agent.name}</h2><AgentStatusLabelOS active={agent.is_active} /></div><p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">Perubahan tersimpan untuk agent Ailene ini. Menyimpan draft tidak mengaktifkan balasan AI.</p></div><div className="flex gap-2"><AppButton type="button" variant="secondary" size="iconSm" aria-label="Muat ulang pengaturan" title={dirty ? "Simpan atau batalkan perubahan sebelum memuat ulang" : "Muat ulang pengaturan"} disabled={dirty || details.isFetching || status.isPending} onClick={() => { void details.refetch(); void list.refetch(); }}><RefreshCw size={14} /></AppButton><AppButton type="button" variant={agent.is_active ? "secondary" : "primary"} size="sm" disabled={dirty || !list.data || details.isFetching || status.isPending} onClick={() => setConfirmStatus(true)}>{agent.is_active ? <Pause size={14} /> : <Play size={14} />}{agent.is_active ? "Nonaktifkan" : "Aktifkan agent"}</AppButton></div></div>
          <div role="tablist" aria-label="Pengaturan agent" className="mb-5 flex gap-1 border-b border-line-soft">{([{ value: "configuration", label: "Prompt & perilaku" }, { value: "knowledge", label: "Knowledge" }] as const).map((item) => <button key={item.value} type="button" role="tab" aria-selected={tab === item.value} className={`border-b-2 px-4 py-3 text-sm ${tab === item.value ? "border-claude font-semibold text-claude dark:text-lime-bright" : "border-transparent text-gray-500 dark:text-zinc-400"}`} onClick={() => navigate({ tab: item.value })}>{item.label}</button>)}</div>
          <div role="tabpanel">{tab === "configuration" ? <AgentSettingsFormOS key={`${agent.id}-${agent.config_version}`} agent={agent} onDirtyChange={setDirty} onSavingChange={setSaving} /> : <AgentKnowledgeSettingsOS key={agent.id} agent={agent} onDirtyChange={setDirty} onSavingChange={setSaving} />}</div>
        </>}
      </section>
    </div>
    <AlertConfirmationOS isOpen={pendingNavigation !== null} onClose={() => setPendingNavigation(null)} onConfirm={() => { if (pendingNavigation) applyNavigation(pendingNavigation); }} title="Buang perubahan yang belum disimpan?" message="Perubahan pada editor ini akan hilang jika Anda berpindah." confirmLabel="Buang perubahan" cancelLabel="Lanjut edit" destructive />
    <AlertConfirmationOS isOpen={confirmStatus} onClose={() => { if (!status.isPending) setConfirmStatus(false); }} onConfirm={() => status.mutate()} isPending={status.isPending} title={agent?.is_active ? "Nonaktifkan balasan AI?" : "Aktifkan agent ini?"} message={agent?.is_active ? "Balasan otomatis Ailene akan berhenti. Pesan manual tetap dapat dikirim tim." : "Agent ini akan menjadi agent aktif Ailene dan dapat membalas pesan pelanggan otomatis. Agent yang sebelumnya aktif akan digantikan."} confirmLabel={agent?.is_active ? "Nonaktifkan" : "Aktifkan agent"} cancelLabel="Batal" />
  </div>;
}

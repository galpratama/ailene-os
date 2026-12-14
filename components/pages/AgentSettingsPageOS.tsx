"use client";

import AppButton from "@/components/buttons/AppButton";
import AgentOverviewOS, { agentReadiness } from "@/components/elements/AgentOverviewOS";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import AppInput from "@/components/fields/AppInput";
import AgentSettingsFormOS from "@/components/forms/AgentSettingsFormOS";
import AgentStatusLabelOS from "@/components/labels/AgentStatusLabelOS";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import AgentKnowledgeSettingsOS from "@/components/static-sections/AgentKnowledgeSettingsOS";
import WhatsAppWorkspaceOS from "@/components/navigations/WhatsAppWorkspaceOS";
import { useSession } from "@/contexts/SessionContext";
import { createWhatsAppAgent, getWhatsAppAgent, listWhatsAppAgents, selectActiveWhatsAppAgent } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Bot, Loader2, Lock, Pause, Play, Plus, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

type Tab = "configuration" | "knowledge";
type Navigation = { id: string } | { tab: Tab };

const updatedFormat = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const tabs = [{ value: "configuration", label: "Prompt & perilaku", icon: SlidersHorizontal }, { value: "knowledge", label: "Knowledge", icon: BookOpen }] as const;

export default function AgentSettingsPageOS({ sessionToken }: { sessionToken: string }) {
  const session = useSession();
  const allowed = session?.role === "administrator";
  const enabled = !!sessionToken && allowed;
  const client = useQueryClient();
  const [input, setInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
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
  const missing = agent ? agentReadiness(agent).filter((item) => !item.done).map((item) => item.label) : [];
  const create = useMutation({
    mutationFn: async () => requireApiData(await createWhatsAppAgent(name.trim())),
    onError: (error) => showErrorToast(error),
    onSuccess: async (created) => {
      setName(""); setCreating(false); setSelectedId(created.id); setTab("configuration"); setInput(""); setPage(1);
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

  if (!allowed) return <WhatsAppWorkspaceOS><div className="mx-auto mt-10 grid max-w-md justify-items-center gap-3 rounded-2xl border border-line bg-card-bg p-8 text-center"><span className="flex size-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-zinc-400"><Lock size={20} aria-hidden="true" /></span><h2 className="font-heading text-base font-semibold">Khusus administrator</h2><p className="text-sm text-gray-500 dark:text-zinc-400">Pengaturan agent hanya dapat diakses administrator.</p><AppButton href="/whatsapp/chat" variant="outline" size="sm">Kembali ke Chat</AppButton></div></WhatsAppWorkspaceOS>;
  return <WhatsAppWorkspaceOS><div className="grid items-start gap-4 pb-6 lg:grid-cols-[18.5rem_minmax(0,1fr)]">
    <aside aria-label="Daftar agent" className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card-bg shadow-sm lg:sticky lg:top-4">
      <div className="space-y-3 border-b border-line-soft p-3">
        <div className="flex items-center justify-between gap-2 px-1"><h2 className="font-heading text-base font-semibold">Agent</h2>{list.data && <span className="text-xs tabular-nums text-gray-500 dark:text-zinc-400">{list.data.metapaging.total_data} agent</span>}</div>
        <AppInput inputId="agent-search" type="search" icon={<Search size={15} />} aria-label="Cari agent" placeholder="Cari agent…" value={input} onChange={(event) => { setInput(event.target.value); setPage(1); }} />
      </div>
      <div className="p-2">
        {list.isPending && <div role="status" aria-label="Memuat agent" className="space-y-1 animate-pulse motion-reduce:animate-none">{[0, 1, 2].map((index) => <div key={index} className="flex items-center gap-3 p-2.5"><span className="size-9 rounded-lg bg-line-soft" /><span className="flex-1 space-y-1.5"><span className="block h-3 w-3/4 rounded bg-line-soft" /><span className="block h-2.5 w-1/2 rounded bg-line-soft" /></span></div>)}</div>}
        {list.isError && <WhatsAppErrorOS error={list.error} onRetry={() => void list.refetch()} />}
        {list.data && <>
          <ul className="space-y-0.5">{list.data.list.map((entry) => {
            const current = entry.id === id;
            return <li key={entry.id}><AppButton type="button" variant="row" size="bare" aria-current={current ? "true" : undefined} onClick={() => navigate({ id: entry.id })} className={`relative flex w-full items-center gap-3 rounded-xl p-2.5 text-left focus-visible:outline-2 focus-visible:outline-claude ${current ? "bg-claude/8 hover:bg-claude/10 dark:bg-white/6 dark:hover:bg-white/8" : ""}`}>
              {current && <span aria-hidden="true" className="absolute inset-y-2.5 left-0 w-0.75 rounded-full bg-claude dark:bg-lime-bright" />}
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${entry.is_active ? "bg-claude text-lime-bright" : "bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-zinc-400"}`}><Bot size={17} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{entry.name}</span><span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-zinc-400">{entry.is_active ? <><span aria-hidden="true" className="size-1.5 rounded-full bg-hijau" />Aktif membalas</> : <>Draft · {updatedFormat.format(new Date(entry.updated_at))}</>}</span></span>
            </AppButton></li>;
          })}</ul>
          {list.data.list.length === 0 && <p className="px-3 py-6 text-center text-sm text-gray-500 dark:text-zinc-400">{keyword ? "Agent tidak ditemukan." : "Belum ada agent."}</p>}
          {list.data.metapaging.total_page > 1 && <div className="flex items-center justify-between gap-2 px-1 pt-2"><AppButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</AppButton><span className="text-xs tabular-nums text-gray-500">{page}/{list.data.metapaging.total_page}</span><AppButton variant="secondary" size="sm" disabled={page >= list.data.metapaging.total_page} onClick={() => setPage(page + 1)}>Berikutnya</AppButton></div>}
        </>}
      </div>
      {list.data && <p className={`mx-3 mb-3 flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${list.data.active_agent_id ? "bg-hijau-t text-claude dark:bg-claude/20 dark:text-lime-bright" : "bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-zinc-300"}`}><span aria-hidden="true" className={`mt-1 size-1.5 shrink-0 rounded-full ${list.data.active_agent_id ? "bg-hijau" : "bg-gray-400"}`} />{list.data.active_agent_id ? "Satu agent sedang aktif membalas WhatsApp Ailene." : "Balasan AI Ailene sedang nonaktif. Semua pesan dibalas tim."}</p>}
      <div className="border-t border-line-soft p-3">
        {creating ? <form onSubmit={submit} className="grid gap-2">
          <AppInput inputId="new-agent-name" label="Nama agent baru" placeholder="Mis. Asisten first meeting" value={name} characterLength={100} disabled={create.isPending} autoFocus onChange={(event) => setName(event.target.value)} />
          <div className="flex gap-2"><AppButton type="button" variant="secondary" size="sm" disabled={create.isPending} onClick={() => { setCreating(false); setName(""); }}>Batal</AppButton><AppButton type="submit" size="sm" className="flex-1 justify-center" disabled={!name.trim() || dirty || create.isPending}>{create.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}Buat draft</AppButton></div>
          {dirty && <p className="text-[11px] text-gray-500 dark:text-zinc-400">Simpan atau batalkan perubahan agent ini dulu.</p>}
        </form> : <AppButton type="button" variant="outlineDashed" size="md" className="w-full justify-center" onClick={() => setCreating(true)}><Plus size={14} />Agent baru</AppButton>}
      </div>
    </aside>

    <section aria-label="Pengaturan agent" className="min-w-0 rounded-2xl border border-line bg-card-bg shadow-sm">
      {!id && !list.isPending && <div className="grid justify-items-center gap-2 px-6 py-20 text-center"><span className="flex size-14 items-center justify-center rounded-2xl bg-claude/10 text-claude dark:bg-claude/20 dark:text-lime-bright"><Bot size={26} aria-hidden="true" /></span><h2 className="mt-2 font-heading text-lg font-semibold">Pilih atau buat agent</h2><p className="max-w-sm text-sm text-gray-500 dark:text-zinc-400">Agent baru disimpan sebagai draft dan tidak langsung membalas pesan.</p><AppButton variant="primary" size="sm" className="mt-2" onClick={() => setCreating(true)}><Plus size={14} />Agent baru</AppButton></div>}
      {id && details.isPending && <div role="status" aria-label="Memuat pengaturan" className="space-y-4 p-6 animate-pulse motion-reduce:animate-none"><div className="flex items-center gap-4"><span className="size-14 rounded-2xl bg-line-soft" /><span className="flex-1 space-y-2"><span className="block h-4 w-48 rounded bg-line-soft" /><span className="block h-3 w-72 rounded bg-line-soft" /></span></div><span className="block h-9 w-72 rounded-xl bg-line-soft" /><span className="block h-64 rounded-xl bg-line-soft" /></div>}
      {details.isError && <div className="p-4"><WhatsAppErrorOS error={details.error} onRetry={() => void details.refetch()} /></div>}
      {agent && <>
        <div className={`space-y-5 rounded-t-2xl border-b border-line-soft p-4 sm:p-6 ${agent.is_active ? "bg-linear-to-br from-claude/8 via-transparent to-transparent dark:from-lime-bright/6" : ""}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <span className={`relative flex size-14 shrink-0 items-center justify-center rounded-2xl ${agent.is_active ? "bg-claude text-lime-bright shadow-sm" : "bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-zinc-400"}`}><Bot size={26} aria-hidden="true" />{agent.is_active && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-card-bg bg-hijau" />}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-heading text-lg font-semibold">{agent.name}</h2><AgentStatusLabelOS active={agent.is_active} inactiveLabel="Draft" /></div>
              <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">{agent.is_active ? "Sedang membalas pelanggan WhatsApp Ailene secara otomatis." : "Belum membalas pelanggan sampai diaktifkan."}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <AppButton type="button" variant="outline" size="icon" aria-label="Muat ulang pengaturan" title={dirty ? "Simpan atau batalkan perubahan sebelum memuat ulang" : "Muat ulang pengaturan"} disabled={dirty || details.isFetching || status.isPending} onClick={() => { void details.refetch(); void list.refetch(); }}><RefreshCw size={14} className={details.isFetching ? "animate-spin motion-reduce:animate-none" : undefined} /></AppButton>
            <AppButton type="button" variant={agent.is_active ? "outline" : "primary"} size="md" title={dirty ? "Simpan perubahan sebelum mengubah status" : undefined} disabled={dirty || !list.data || details.isFetching || status.isPending} onClick={() => setConfirmStatus(true)}>{agent.is_active ? <Pause size={14} /> : <Play size={14} />}{agent.is_active ? "Nonaktifkan" : "Aktifkan agent"}</AppButton>
          </div>
        </div>
        <AgentOverviewOS agent={agent} onOpenTab={(next) => navigate({ tab: next })} />
        </div>
        <div className="px-4 pt-4 sm:px-6">
          <div role="tablist" aria-label="Pengaturan agent" className="inline-flex rounded-xl border border-sb-border-soft bg-sb-tab-track-bg p-0.5">{tabs.map(({ value, label, icon: Icon }) => <button key={value} type="button" role="tab" id={`agent-tab-${value}`} aria-controls="agent-tabpanel" aria-selected={tab === value} className={`flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs transition-colors ${tab === value ? "bg-sb-tab-active-bg font-semibold text-sb-item-active-text shadow-sm" : "font-medium text-sb-text hover:text-sb-text-strong"}`} onClick={() => navigate({ tab: value })}><Icon size={14} aria-hidden="true" />{label}</button>)}</div>
        </div>
        <div role="tabpanel" id="agent-tabpanel" aria-labelledby={`agent-tab-${tab}`} className="px-4 pb-4 pt-2 sm:px-6 sm:pb-6">{tab === "configuration" ? <AgentSettingsFormOS key={`${agent.id}-${agent.config_version}`} agent={agent} onDirtyChange={setDirty} onSavingChange={setSaving} /> : <AgentKnowledgeSettingsOS key={agent.id} agent={agent} onDirtyChange={setDirty} onSavingChange={setSaving} />}</div>
      </>}
    </section>
    <AlertConfirmationOS isOpen={pendingNavigation !== null} onClose={() => setPendingNavigation(null)} onConfirm={() => { if (pendingNavigation) applyNavigation(pendingNavigation); }} title="Buang perubahan yang belum disimpan?" message="Perubahan pada editor ini akan hilang jika Anda berpindah." confirmLabel="Buang perubahan" cancelLabel="Lanjut edit" destructive />
    <AlertConfirmationOS isOpen={confirmStatus} onClose={() => { if (!status.isPending) setConfirmStatus(false); }} onConfirm={() => status.mutate()} isPending={status.isPending} title={agent?.is_active ? "Nonaktifkan balasan AI?" : "Aktifkan agent ini?"} message={agent?.is_active ? "Balasan otomatis Ailene akan berhenti. Pesan manual tetap dapat dikirim tim." : `Agent ini akan menjadi agent aktif Ailene dan dapat membalas pesan pelanggan otomatis. Agent yang sebelumnya aktif akan digantikan.${missing.length ? ` Belum diisi: ${missing.join(", ")}.` : ""}`} confirmLabel={agent?.is_active ? "Nonaktifkan" : "Aktifkan agent"} cancelLabel="Batal" />
  </div></WhatsAppWorkspaceOS>;
}

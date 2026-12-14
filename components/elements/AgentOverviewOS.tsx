"use client";

import type { WhatsAppAgent } from "@/apis/whatsapp";
import { AGENT_KNOWLEDGE_LIMIT } from "@/lib/whatsapp-agent";
import { BookOpen, Check, Cpu, History, ListChecks, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type AgentTab = "configuration" | "knowledge";

const updatedFormat = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// The fields an agent needs before it should answer customers, and which editor tab fills each.
export function agentReadiness(agent: WhatsAppAgent) {
  return [
    { label: "Model AI", done: agent.model_id !== null, tab: "configuration" },
    { label: "Kepribadian", done: !!agent.personality?.trim(), tab: "configuration" },
    { label: "System prompt", done: !!agent.system_prompt?.trim(), tab: "configuration" },
    { label: "Syarat alih ke tim", done: !!agent.transfer_conditions?.trim(), tab: "configuration" },
    { label: "Knowledge aktif", done: agent.knowledge_characters > 0, tab: "knowledge" },
  ] as const satisfies readonly { label: string; done: boolean; tab: AgentTab }[];
}

// Overview strip under the agent header: readiness, model, knowledge budget and config version at a glance.
export default function AgentOverviewOS({ agent, onOpenTab }: { agent: WhatsAppAgent; onOpenTab: (tab: AgentTab) => void }) {
  const items = agentReadiness(agent);
  const done = items.filter((item) => item.done).length;
  const knowledgeRatio = agent.knowledge_characters / AGENT_KNOWLEDGE_LIMIT;
  const knowledgeTone = knowledgeRatio > 1 ? "bg-merah" : knowledgeRatio >= 0.8 ? "bg-kuning" : "bg-claude dark:bg-lime-bright";
  return <div className="@container space-y-3">
    <div className="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4">
      <Tile icon={ListChecks} label="Kesiapan" value={<><span className="tabular-nums">{done}</span><span className="text-sm font-normal text-gray-400 dark:text-zinc-500">/{items.length}</span></>}>
        <div aria-hidden="true" className="flex gap-1">{items.map((item) => <span key={item.label} className={`h-1.5 flex-1 rounded-full ${item.done ? "bg-claude dark:bg-lime-bright" : "bg-line-soft"}`} />)}</div>
      </Tile>
      <Tile icon={Cpu} label="Model" value={<span className="block truncate text-base">{agent.model?.display_name ?? "Belum dipilih"}</span>}>
        <p className="truncate text-[11px] text-gray-500 dark:text-zinc-400">{agent.model ? agent.model.provider : "Pilih di Prompt & perilaku"}</p>
      </Tile>
      <Tile icon={BookOpen} label="Knowledge" value={<><span className="tabular-nums">{Math.round(knowledgeRatio * 100)}</span><span className="text-sm font-normal text-gray-400 dark:text-zinc-500">%</span></>}>
        <div role="meter" aria-label="Pemakaian knowledge" aria-valuemin={0} aria-valuemax={AGENT_KNOWLEDGE_LIMIT} aria-valuenow={Math.min(agent.knowledge_characters, AGENT_KNOWLEDGE_LIMIT)} className="h-1.5 overflow-hidden rounded-full bg-line-soft"><span className={`block h-full rounded-full ${knowledgeTone}`} style={{ width: `${Math.min(knowledgeRatio, 1) * 100}%` }} /></div>
      </Tile>
      <Tile icon={History} label="Versi konfigurasi" value={<span className="tabular-nums">v{agent.config_version}</span>}>
        <p className="truncate text-[11px] text-gray-500 dark:text-zinc-400">Diubah {updatedFormat.format(new Date(agent.updated_at))}</p>
      </Tile>
    </div>
    <ul aria-label="Checklist kesiapan agent" className="flex flex-wrap gap-1.5">{items.map((item) => <li key={item.label}>
      {item.done ? <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line-soft px-2.5 text-[11px] font-medium text-gray-600 dark:text-zinc-300"><span className="flex size-3.5 items-center justify-center rounded-full bg-claude text-lime-bright"><Check size={9} strokeWidth={3} aria-hidden="true" /></span>{item.label}</span>
        : <button type="button" onClick={() => onOpenTab(item.tab)} className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-line px-2.5 text-[11px] font-medium text-gray-500 transition-colors hover:border-claude hover:text-claude focus-visible:outline-2 focus-visible:outline-claude dark:text-zinc-400 dark:hover:text-lime-bright"><span aria-hidden="true" className="size-3.5 rounded-full border border-dashed border-current" />{item.label}<span className="sr-only"> belum diisi, buka editor</span></button>}
    </li>)}</ul>
  </div>;
}

function Tile({ icon: Icon, label, value, children }: { icon: LucideIcon; label: string; value: ReactNode; children: ReactNode }) {
  return <div className="min-w-0 space-y-2 rounded-xl border border-line-soft bg-gray-50/60 p-3 dark:bg-white/3">
    <p className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 dark:text-zinc-400"><Icon size={12} aria-hidden="true" />{label}</p>
    <p className="font-heading text-xl font-semibold leading-none">{value}</p>
    {children}
  </div>;
}

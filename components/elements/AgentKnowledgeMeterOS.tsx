import { AGENT_KNOWLEDGE_LIMIT } from "@/lib/whatsapp-agent";

// How much of the agent's combined active-knowledge budget is used; turns amber near the cap and red past it.
export default function AgentKnowledgeMeterOS({ used, label = "Konteks aktif" }: { used: number; label?: string }) {
  const ratio = used / AGENT_KNOWLEDGE_LIMIT;
  const tone = ratio > 1 ? "bg-merah" : ratio >= 0.8 ? "bg-kuning" : "bg-claude dark:bg-lime-bright";
  const remaining = AGENT_KNOWLEDGE_LIMIT - used;
  return <div className="space-y-2">
    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
      <span className="font-medium text-gray-700 dark:text-zinc-300">{label}</span>
      <span className="tabular-nums text-gray-500 dark:text-zinc-400"><span className={`font-semibold ${ratio > 1 ? "text-merah" : "text-gray-900 dark:text-zinc-100"}`}>{used.toLocaleString("id-ID")}</span> / {AGENT_KNOWLEDGE_LIMIT.toLocaleString("id-ID")} karakter · {remaining >= 0 ? `sisa ${remaining.toLocaleString("id-ID")}` : `lebih ${Math.abs(remaining).toLocaleString("id-ID")}`}</span>
    </div>
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={AGENT_KNOWLEDGE_LIMIT} aria-valuenow={Math.min(used, AGENT_KNOWLEDGE_LIMIT)} className="h-2 overflow-hidden rounded-full bg-line-soft">
      <span className={`block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${tone}`} style={{ width: `${Math.min(ratio, 1) * 100}%` }} />
    </div>
  </div>;
}

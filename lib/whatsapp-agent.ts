import type { WhatsAppAgentKnowledge } from "@/apis/whatsapp";

export const AGENT_KNOWLEDGE_LIMIT = 6000;

type KnowledgeText = Pick<WhatsAppAgentKnowledge, "title" | "content" | "status">;
function sourceCharacters(source: KnowledgeText | null) {
  return source?.status === "active" ? Array.from(`${source.title.trim()}: ${source.content?.trim() ?? ""}`).length : 0;
}

export function nextKnowledgeCharacters(total: number, previous: KnowledgeText | null, next: KnowledgeText) {
  const before = sourceCharacters(previous);
  const remaining = Math.max(0, total - before - (before && total > before ? 2 : 0));
  const after = sourceCharacters(next);
  return remaining + after + (after && remaining ? 2 : 0);
}

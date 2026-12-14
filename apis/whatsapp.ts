import "server-only";

import { callApi, type ApiEnvelope, type ApiList } from "./api";
import { getSessionToken } from "./session";

export type WhatsAppWorkspace = { id: string; name: string; slug: string; has_active_agent: boolean };
export type WhatsAppConversation = {
  id: string; tenant_id: string; full_name: string; phone_number: string;
  unread_count: number; last_read_id: string | null; window_expired: boolean;
  last_message: string | null; last_message_type: string | null;
  last_message_direction: "inbound" | "outbound" | null;
  last_message_status: WhatsAppMessageStatus | null; last_message_at: string | null;
  created_at: string; updated_at: string;
};
export type WhatsAppMessageStatus = "sent" | "delivered" | "read" | "failed";
export type WhatsAppAttachment = {
  storage_url?: string; mime_type?: string; filename?: string; caption?: string;
  latitude?: number; longitude?: number; name?: string; address?: string; emoji?: string;
};
export type WhatsAppContact = { name?: { formatted_name?: string }; phones?: { phone?: string; wa_id?: string }[] };
export type WhatsAppChat = {
  id: string; conv_id: string; wam_id: string | null; direction: "inbound" | "outbound";
  sender_type: string | null; reply_to_id: string | null; type: string; message: string | null;
  attachment: WhatsAppAttachment | WhatsAppContact[] | null;
  status: WhatsAppMessageStatus | null; created_at: string; updated_at: string;
};
export type WhatsAppConversationPage = ApiList<WhatsAppConversation> & {
  metapaging: ApiList<WhatsAppConversation>["metapaging"] & { has_active_agent: boolean };
};
export type WhatsAppLead = {
  conv_id: string; stage_id: string | null; stage_name: string | null; stage_desc: string | null;
  handler_id: string | null; mode: "ai" | "human"; note: string | null; updated_at: string;
};
export type WhatsAppLeadStage = { id: string; key: string; name: string; description: string | null; position: number };
export type WhatsAppRange = { start_date: string; end_date: string };
export type WhatsAppSummary = {
  active_conversation_count: number; new_conversation_count: number; inbound_turn_count: number;
  unanswered_turn_count: number; median_response_seconds: number | null;
  reply_rate_percent: number; within_target_percent: number;
  replied_turn_count: number; unanswered_conversation_count: number; within_target_count: number;
  p90_response_seconds: number | null;
};
export type WhatsAppVolumeRow = { date: string; conversation_count: number; new_conversation_count: number; returning_conversation_count: number };
export type WhatsAppUnanswered = {
  conv_id: string; full_name: string; phone_number: string; brand_name: string | null;
  first_unanswered_at: string; waiting_hours: number; unanswered_turn_count: number;
};

export type WhatsAppDaily = WhatsAppVolumeRow & {
  inbound_message_count: number; outbound_message_count: number;
  inbound_turn_count: number; replied_turn_count: number;
  median_response_seconds: number | null; p90_response_seconds: number | null;
  within_target_count: number; within_target_percent: number;
};
export type WhatsAppHeatmapCell = { day_of_week: number; hour: number; inbound_message_count: number; outbound_message_count: number };
export type WhatsAppStageCount = { stage_id: string | null; stage_name: string; conversation_count: number; mode_ai_count: number; mode_human_count: number };
export type WhatsAppAnalyticsData = {
  start_date: string; end_date: string; timezone: string; target_seconds: number; updated_at: string;
  summary: WhatsAppSummary; previous: WhatsAppSummary;
  daily: WhatsAppDaily[]; heatmap: WhatsAppHeatmapCell[]; stages: WhatsAppStageCount[];
  unanswered: ApiList<WhatsAppUnanswered>;
};

export async function getWhatsAppWorkspace(): Promise<ApiEnvelope<WhatsAppWorkspace>> {
  return callApi("/api/v2/whatsapp/workspace", { token: await getSessionToken() });
}
export async function getWhatsAppAnalytics(range: WhatsAppRange): Promise<ApiEnvelope<WhatsAppAnalyticsData>> {
  return callApi("/api/v2/whatsapp/analytics", { token: await getSessionToken(), body: { start_date: range.start_date, end_date: range.end_date } });
}
export async function getWhatsAppUnanswered(range: WhatsAppRange, page = 1): Promise<ApiEnvelope<ApiList<WhatsAppUnanswered>>> {
  return callApi("/api/v2/whatsapp/analytics/unanswered", { token: await getSessionToken(), body: { start_date: range.start_date, end_date: range.end_date, page, page_size: 20 } });
}
export async function listWhatsAppConversations(page = 1, keyword = ""): Promise<ApiEnvelope<WhatsAppConversationPage>> {
  return callApi("/api/v2/whatsapp/conversations", { token: await getSessionToken(), body: { page, page_size: 30, ...(keyword.trim() ? { keyword: keyword.trim() } : {}) } });
}
export async function listWhatsAppChats(conversationId: string, page = 1): Promise<ApiEnvelope<ApiList<WhatsAppChat>>> {
  return callApi("/api/v2/whatsapp/chats", { token: await getSessionToken(), body: { conv_id: conversationId, page, page_size: 50 } });
}
export async function markWhatsAppRead(conversationId: string): Promise<ApiEnvelope<{ id: string; last_read_id: string | null; unread_count: number }>> {
  return callApi("/api/v2/whatsapp/read", { token: await getSessionToken(), body: { conv_id: conversationId } });
}
export async function sendWhatsAppMessage(conversationId: string, message: string, replyToId?: string): Promise<ApiEnvelope<WhatsAppChat>> {
  return callApi("/api/v2/whatsapp/send", { token: await getSessionToken(), timeoutMs: 30_000, body: { conv_id: conversationId, message, ...(replyToId ? { reply_to_id: replyToId } : {}) } });
}
export async function getWhatsAppLead(conversationId: string): Promise<ApiEnvelope<WhatsAppLead>> {
  return callApi("/api/v2/whatsapp/leads/details", { token: await getSessionToken(), body: { conv_id: conversationId } });
}
export async function changeWhatsAppMode(conversationId: string, mode: WhatsAppLead["mode"]): Promise<ApiEnvelope<WhatsAppLead>> {
  return callApi("/api/v2/whatsapp/leads/change-mode", { token: await getSessionToken(), body: { conv_id: conversationId, mode } });
}
export async function updateWhatsAppLead(conversationId: string, changes: { stage_id?: string | null; note?: string | null }): Promise<ApiEnvelope<WhatsAppLead>> {
  return callApi("/api/v2/whatsapp/leads/update", { token: await getSessionToken(), body: { conv_id: conversationId, ...changes } });
}
export async function listWhatsAppLeadStages(page = 1): Promise<ApiEnvelope<ApiList<WhatsAppLeadStage>>> {
  return callApi("/api/v2/whatsapp/lead-stages", { token: await getSessionToken(), body: { page, page_size: 100 } });
}

export type WhatsAppSalesLead = {
  pipeline_id: number; company_id: number; company_name: string; stage_code: string; stage_name: string; phase: "sdr" | "bdr";
  sales_owner_name: string | null; contact_name: string | null; phone_match: boolean;
};
export type WhatsAppSalesLink = { conv_id: string; linked_by_name: string | null; linked_at: string; lead: WhatsAppSalesLead | null };

export async function getWhatsAppSalesLink(conversationId: string): Promise<ApiEnvelope<{ link: WhatsAppSalesLink | null }>> {
  return callApi("/api/v2/whatsapp/lead-link", { token: await getSessionToken(), body: { conv_id: conversationId } });
}
export async function listWhatsAppSalesLinkCandidates(conversationId: string, keyword = ""): Promise<ApiEnvelope<ApiList<WhatsAppSalesLead>>> {
  return callApi("/api/v2/whatsapp/lead-link/candidates", { token: await getSessionToken(), body: { conv_id: conversationId, page: 1, page_size: 8, ...(keyword.trim() ? { keyword: keyword.trim() } : {}) } });
}
export async function saveWhatsAppSalesLink(conversationId: string, pipelineId: number): Promise<ApiEnvelope<{ link: WhatsAppSalesLink | null }>> {
  return callApi("/api/v2/whatsapp/lead-link/save", { token: await getSessionToken(), body: { conv_id: conversationId, pipeline_id: pipelineId } });
}
export async function deleteWhatsAppSalesLink(conversationId: string): Promise<ApiEnvelope<null>> {
  return callApi("/api/v2/whatsapp/lead-link/delete", { token: await getSessionToken(), body: { conv_id: conversationId } });
}

export type WhatsAppAgentModel = { id: number; provider: string; api_model: string; display_name: string };
export type WhatsAppAgentSummary = { id: string; name: string; is_active: boolean; config_version: number; updated_at: string };
export type WhatsAppAgent = WhatsAppAgentSummary & {
  model_id: number | null;
  model: WhatsAppAgentModel | null;
  personality: string | null;
  system_prompt: string | null;
  transfer_conditions: string | null;
  knowledge_characters: number;
  created_at: string;
};
export type WhatsAppAgentPage = ApiList<WhatsAppAgentSummary> & { active_agent_id: string | null };
export type WhatsAppAgentUpdate = {
  id: string; config_version: number; name: string; model_id: number | null;
  personality: string | null; system_prompt: string | null; transfer_conditions: string | null;
};
export type WhatsAppAgentKnowledge = {
  id: string; agent_id: string; title: string; kind: "text" | "url" | "file";
  source_uri: string | null; content: string | null; status: "active" | "inactive";
  created_at: string; updated_at: string;
};
export type WhatsAppAgentKnowledgeSave = Pick<WhatsAppAgentKnowledge, "agent_id" | "title" | "kind" | "source_uri" | "content" | "status"> & { id?: string; config_version: number };

export async function listWhatsAppAgents(page = 1, keyword = ""): Promise<ApiEnvelope<WhatsAppAgentPage>> {
  return callApi("/api/v2/whatsapp/agents", { token: await getSessionToken(), body: { page, page_size: 20, keyword } });
}
export async function getWhatsAppAgent(id: string): Promise<ApiEnvelope<WhatsAppAgent>> {
  return callApi("/api/v2/whatsapp/agents/details", { token: await getSessionToken(), body: { id } });
}
export async function listWhatsAppAgentModels(page = 1, keyword = ""): Promise<ApiEnvelope<ApiList<WhatsAppAgentModel>>> {
  return callApi("/api/v2/whatsapp/agents/models", { token: await getSessionToken(), body: { page, page_size: 20, keyword } });
}
export async function createWhatsAppAgent(name: string): Promise<ApiEnvelope<WhatsAppAgent>> {
  return callApi("/api/v2/whatsapp/agents/create", { token: await getSessionToken(), body: { name } });
}
export async function updateWhatsAppAgent(payload: WhatsAppAgentUpdate): Promise<ApiEnvelope<WhatsAppAgent>> {
  return callApi("/api/v2/whatsapp/agents/update", { token: await getSessionToken(), body: payload });
}
export async function selectActiveWhatsAppAgent(payload: { id: string | null; config_version?: number; expected_active_agent_id: string | null }): Promise<ApiEnvelope<{ active_agent_id: string | null }>> {
  return callApi("/api/v2/whatsapp/agents/select-active", { token: await getSessionToken(), body: payload });
}
export async function listWhatsAppAgentKnowledge(agentId: string, page = 1): Promise<ApiEnvelope<ApiList<WhatsAppAgentKnowledge>>> {
  return callApi("/api/v2/whatsapp/agents/knowledge", { token: await getSessionToken(), body: { agent_id: agentId, page, page_size: 20 } });
}
export async function saveWhatsAppAgentKnowledge(payload: WhatsAppAgentKnowledgeSave): Promise<ApiEnvelope<WhatsAppAgentKnowledge>> {
  return callApi("/api/v2/whatsapp/agents/knowledge/save", { token: await getSessionToken(), body: payload });
}

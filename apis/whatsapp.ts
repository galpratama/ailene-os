import "server-only";

import { callApi, type ApiEnvelope, type ApiList } from "./api";
import { getSession } from "./session";
import { STATUS_OK, STATUS_UNAUTHORIZED, STATUS_FORBIDDEN, STATUS_INTERNAL_SERVER_ERROR, isSuccessStatus } from "@/lib/status_code";
import { cache } from "react";

export type WhatsAppTenant = { id: string; name: string; slug: string };
export type WhatsAppUser = { id: string; full_name: string; email: string; tenants: WhatsAppTenant[] };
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
export type WhatsAppRange = { tenant_id: string; start_date: string; end_date: string };
export type WhatsAppSummary = {
  active_conversation_count: number; new_conversation_count: number; inbound_turn_count: number;
  unanswered_turn_count: number; median_response_seconds: number | null;
  reply_rate_percent: number; within_target_percent: number;
};
export type WhatsAppVolumeRow = { date: string; conversation_count: number; new_conversation_count: number; returning_conversation_count: number };
export type WhatsAppUnanswered = {
  conv_id: string; full_name: string; phone_number: string; brand_name: string | null;
  first_unanswered_at: string; waiting_hours: number; unanswered_turn_count: number;
};

export type WhatsAppAnalyticsData = {
  summary: ApiEnvelope<WhatsAppSummary>;
  volume: ApiEnvelope<{ list: WhatsAppVolumeRow[] }>;
  unanswered: ApiEnvelope<ApiList<WhatsAppUnanswered>>;
};

async function request<T>(path: string, token: string, body?: unknown): Promise<ApiEnvelope<T>> {
  const baseUrl = process.env.WHATSAPP_BASE_URL;
  if (!baseUrl) return { status: STATUS_INTERNAL_SERVER_ERROR, message: "Koneksi WhatsApp belum dikonfigurasi. Hubungi administrator." };
  try {
    return await callApi<T>(`/api/v1/${path}`, { baseUrl, token, body });
  } catch {
    return { status: STATUS_INTERNAL_SERVER_ERROR, message: "API WhatsApp tidak dapat dihubungi. Silakan coba lagi." };
  }
}

async function whatsappCredentials(): Promise<{ token: string } | { failure: ApiEnvelope<never> }> {
  const { user, error } = await getSession();
  if (error) return { failure: { status: STATUS_INTERNAL_SERVER_ERROR, message: error } };
  if (!user) return { failure: { status: STATUS_UNAUTHORIZED, message: "Sesi OS berakhir. Silakan masuk kembali." } };
  const token = process.env.WHATSAPP_JWT?.trim();
  if (!token) return { failure: { status: STATUS_UNAUTHORIZED, message: "JWT WhatsApp belum dikonfigurasi. Hubungi administrator." } };
  return { token };
}

// Workspace dan analytics memerlukan profil tenant; endpoint inbox sendiri memverifikasi JWT pada setiap request.
const whatsappIdentity = cache(async (): Promise<{ token?: string; result: ApiEnvelope<WhatsAppUser> }> => {
  const credentials = await whatsappCredentials();
  if ("failure" in credentials) return { result: credentials.failure };
  const result = await request<WhatsAppUser>("auth/check-session", credentials.token);
  if (!isSuccessStatus(result.status) || !result.data) return { result };
  const tenants = result.data.tenants.filter(({ name, slug }) => slug.trim().toLowerCase() === "ailene" || name.trim().toLowerCase() === "ailene");
  return { token: credentials.token, result: { ...result, data: { ...result.data, tenants } } };
});

export async function getWhatsAppSession(): Promise<ApiEnvelope<WhatsAppUser>> {
  return (await whatsappIdentity()).result;
}

async function inbox<T>(path: string, body: unknown): Promise<ApiEnvelope<T>> {
  const credentials = await whatsappCredentials();
  if ("failure" in credentials) return credentials.failure;
  return request<T>(path, credentials.token, body);
}

async function statsAccess(range: WhatsAppRange): Promise<{ secret: string } | { failure: ApiEnvelope<never> }> {
  const session = await getWhatsAppSession();
  if (!isSuccessStatus(session.status) || !session.data) return { failure: { ...session, data: undefined } };
  if (!session.data.tenants.some(({ id }) => id === range.tenant_id)) {
    return { failure: { status: STATUS_FORBIDDEN, message: "Anda tidak memiliki akses ke workspace ini." } };
  }
  const secret = process.env.WHATSAPP_CLIENT_SECRET;
  if (!secret) return { failure: { status: STATUS_INTERNAL_SERVER_ERROR, message: "Koneksi analytics WhatsApp belum dikonfigurasi. Hubungi administrator." } };
  return { secret };
}

async function stats<T>(path: string, range: WhatsAppRange, extra: object = {}): Promise<ApiEnvelope<T>> {
  const access = await statsAccess(range);
  if ("failure" in access) return access.failure;
  return request<T>(`stats/${path}`, access.secret, { ...range, timezone: "Asia/Jakarta", ...extra });
}

export async function getWhatsAppAnalytics(range: WhatsAppRange): Promise<ApiEnvelope<WhatsAppAnalyticsData>> {
  const access = await statsAccess(range);
  if ("failure" in access) return access.failure;
  const body = { ...range, timezone: "Asia/Jakarta" };
  const [summary, volume, unanswered] = await Promise.all([
    request<WhatsAppSummary>("stats/summary", access.secret, body),
    request<{ list: WhatsAppVolumeRow[] }>("stats/chats-volume", access.secret, body),
    request<ApiList<WhatsAppUnanswered>>("stats/unanswered", access.secret, { ...body, page: 1, page_size: 20 }),
  ]);
  return { status: STATUS_OK, data: { summary, volume, unanswered } };
}

export function listWhatsAppConversations(tenantId: string, page = 1, search = "") {
  return inbox<WhatsAppConversationPage>("whatsapp/conversations", { tenant_id: tenantId, page, page_size: 30, ...(search.trim() ? { search: search.trim() } : {}) });
}
export function listWhatsAppChats(conversationId: string, page = 1) {
  return inbox<ApiList<WhatsAppChat>>("whatsapp/chats", { conv_id: conversationId, page, page_size: 50 });
}
export function markWhatsAppRead(conversationId: string) {
  return inbox<{ id: string; last_read_id: string | null; unread_count: number }>("whatsapp/update/conversation-as-read", { conv_id: conversationId });
}
export function sendWhatsAppMessage(conversationId: string, message: string, replyToId?: string) {
  return inbox<WhatsAppChat>("whatsapp/send", { conv_id: conversationId, message, ...(replyToId ? { reply_to_id: replyToId } : {}) });
}
export function getWhatsAppLead(conversationId: string) {
  return inbox<WhatsAppLead>("leads/details", { conv_id: conversationId });
}
export function changeWhatsAppMode(conversationId: string, mode: WhatsAppLead["mode"]) {
  return inbox<Omit<WhatsAppLead, "stage_name" | "stage_desc">>("leads/change-mode", { conv_id: conversationId, mode });
}
export function updateWhatsAppLead(conversationId: string, changes: { stage_id?: string | null; note?: string | null }) {
  return inbox<WhatsAppLead>("leads/update", { conv_id: conversationId, ...changes });
}
export function listWhatsAppLeadStages(tenantId: string, page = 1) {
  return inbox<ApiList<WhatsAppLeadStage>>("lead-stages", { tenant_id: tenantId, page, page_size: 100 });
}
export function getWhatsAppSummary(range: WhatsAppRange) { return stats<WhatsAppSummary>("summary", range); }
export function getWhatsAppVolume(range: WhatsAppRange) { return stats<{ list: WhatsAppVolumeRow[] }>("chats-volume", range); }
export function getWhatsAppUnanswered(range: WhatsAppRange, page = 1) { return stats<ApiList<WhatsAppUnanswered>>("unanswered", range, { page, page_size: 20 }); }

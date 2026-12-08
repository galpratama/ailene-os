import "server-only";

import type { PreTrainingSurveyAnswers, VoiceQuestionId } from "@/lib/pre-training-survey";
import { callApi, clientSecret, type ApiEnvelope, type ApiList } from "./api";
import { getSessionToken } from "./session";
import type { UploadTarget } from "./storage";

export type SurveyCampaignStatus = "open" | "closed";
export type SurveyTranscriptStatus = "pending" | "transcribing" | "completed" | "failed" | "manual_required";
export type SurveySummaryStatus = "draft" | "sent";

export type SurveyCampaign = {
  id: number;
  client_name: string;
  deal_id: number | null;
  pic_name: string;
  training_date: string;
  deadline: string;
  expected_participants: number;
  token: string;
  status: SurveyCampaignStatus;
  expires_at: string;
  client_ok_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  response_count: number;
  pending_transcripts: number;
  latest_summary_id: number | null;
  latest_summary_status: SurveySummaryStatus | null;
};

export type PublicSurveyCampaign = {
  client_name: string;
  training_date: string;
  deadline: string;
  expires_at: string;
  is_open: boolean;
  closed_reason: string;
};

export type SurveyResponseMedia = {
  id: number;
  response_id: number;
  question_id: VoiceQuestionId;
  audio_url: string;
  mime_type: string;
  transcript: string | null;
  transcript_status: SurveyTranscriptStatus;
  transcript_error: string | null;
  duration_sec: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SurveyResponseItem = {
  id: number;
  campaign_id: number;
  participant_code: string;
  name: string;
  division: string;
  job_level: string;
  consent_at: string;
  answers: PreTrainingSurveyAnswers;
  level_score: number;
  level_label: string;
  overconfident: boolean;
  submitted_at: string;
  media: SurveyResponseMedia[];
};

export type SurveySummary = {
  id: number;
  campaign_id: number;
  version: number;
  model: string;
  prompt_version: string;
  client_md: string;
  trainer_md: string;
  edited_client_md: string | null;
  edited_trainer_md: string | null;
  status: SurveySummaryStatus;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SurveyCampaignDetails = {
  campaign: SurveyCampaign;
  latest_summary: SurveySummary | null;
  summaries: SurveySummary[];
  default_module_library: string;
};

export type PublicSubmitMediaInput = {
  question_id: VoiceQuestionId;
  audio_url: string;
  mime_type: string;
  duration_sec: number;
};

export type PublicSubmitSurveyPayload = {
  token: string;
  consent_at: string;
  answers: PreTrainingSurveyAnswers;
  media: PublicSubmitMediaInput[];
  client_ip?: string;
};

// Public BIZ endpoints use CLIENT_SECRET (participants have no login).
export async function getPublicSurveyCampaign(token: string): Promise<ApiEnvelope<PublicSurveyCampaign>> {
  return callApi("/api/v2/surveys/public/campaign", { token: clientSecret(), body: { token } });
}

export type PublicVoiceUploadPayload = {
  token: string;
  question_id: VoiceQuestionId;
  object_id: string;
  content_type: string;
  size: number;
  client_ip?: string;
};

// Presigned R2 PUT for one recording; a retry with the same object_id targets the same object.
export async function createPublicSurveyVoiceUploadUrl(
  payload: PublicVoiceUploadPayload
): Promise<ApiEnvelope<UploadTarget>> {
  return callApi("/api/v2/surveys/public/voice-upload-url", { token: clientSecret(), body: payload });
}

export async function submitPublicSurveyResponse(
  payload: PublicSubmitSurveyPayload
): Promise<ApiEnvelope<{ submitted: boolean }>> {
  return callApi("/api/v2/surveys/public/submit", { token: clientSecret(), body: payload });
}

// OS Admin endpoints use the live staff session cookie.
export async function listSurveyCampaigns(options: {
  keyword?: string;
  status?: SurveyCampaignStatus;
  page?: number;
  page_size?: number;
} = {}): Promise<ApiEnvelope<ApiList<SurveyCampaign>>> {
  return callApi("/api/v2/surveys/campaigns", { token: await getSessionToken(), body: options });
}

export async function createSurveyCampaign(payload: {
  client_name: string;
  pic_name: string;
  training_date: string;
  deadline?: string;
  expected_participants: number;
  deal_id?: number;
}): Promise<ApiEnvelope<SurveyCampaign>> {
  return callApi("/api/v2/surveys/campaigns/create", { token: await getSessionToken(), body: payload });
}

export async function getSurveyCampaignDetails(id: number): Promise<ApiEnvelope<SurveyCampaignDetails>> {
  return callApi("/api/v2/surveys/campaigns/details", { token: await getSessionToken(), body: { id } });
}

export async function updateSurveyCampaign(payload: {
  id: number;
  client_name?: string;
  pic_name?: string;
  training_date?: string;
  deadline?: string;
  expected_participants?: number;
  status?: SurveyCampaignStatus;
  client_ok_at?: string | null;
}): Promise<ApiEnvelope<SurveyCampaign>> {
  return callApi("/api/v2/surveys/campaigns/update", { token: await getSessionToken(), body: payload });
}

export async function listSurveyResponses(
  campaign_id: number
): Promise<ApiEnvelope<{ list: SurveyResponseItem[] }>> {
  return callApi("/api/v2/surveys/responses", { token: await getSessionToken(), body: { campaign_id } });
}

export async function updateSurveyMediaTranscript(payload: {
  id: number;
  transcript: string;
}): Promise<ApiEnvelope<SurveyResponseMedia>> {
  return callApi("/api/v2/surveys/media/update-transcript", { token: await getSessionToken(), body: payload });
}

export async function retrySurveyMediaTranscription(id: number): Promise<ApiEnvelope<SurveyResponseMedia>> {
  return callApi("/api/v2/surveys/media/retry-transcribe", { token: await getSessionToken(), body: { id } });
}

export async function generateSurveySummary(payload: {
  campaign_id: number;
  module_library?: string;
}): Promise<ApiEnvelope<SurveySummary>> {
  return callApi("/api/v2/surveys/summaries/generate", { token: await getSessionToken(), body: payload });
}

export async function updateSurveySummary(payload: {
  id: number;
  edited_client_md?: string | null;
  edited_trainer_md?: string | null;
  status?: SurveySummaryStatus;
}): Promise<ApiEnvelope<SurveySummary>> {
  return callApi("/api/v2/surveys/summaries/update", { token: await getSessionToken(), body: payload });
}

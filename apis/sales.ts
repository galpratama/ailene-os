import "server-only";

import { callApi, clientSecret, type ApiEnvelope, type ApiList } from "./api";
import { getSessionToken } from "./session";

export type LeadSource = "inbound" | "outbound";
// Operating-layer channel taxonomy; the first five values are legacy and kept for existing rows.
export type LeadChannel =
  | "referral" | "linkedin" | "thread" | "instagram" | "facebook"
  | "google_ads" | "meta_ads"
  | "seo" | "direct" | "organic_social" | "ai_assistant" | "web_referral" | "b2c_bridge"
  | "ref_raymond_chin" | "ref_network" | "ref_client"
  | "out_raymond_db" | "out_linkedin" | "out_threads" | "out_existing_bu"
  | "public_workshop" | "webinar" | "exhibition"
  | "expansion";
export type PipelinePhase = "sdr" | "bdr";

export type PipelineStage = string;

export type EmployeeBand = "1_49" | "50_99" | "100_499" | "500_999" | "1000_plus";
export type FunnelStep = "lead" | "mql" | "sql" | "meeting" | "meeting_held" | "quotation" | "won";
// Why an SDR lead was disqualified or a BDR deal was lost; the stage's outcome_kind says which one it needs.
export type OutcomeKind = "disqualified" | "lost";

export type PipelineStageDefinition = {
  code: PipelineStage;
  phase: PipelinePhase;
  name: string;
  sort_order: number;
  terminal: boolean;
  system: boolean;
  win_probability: number | null;
  funnel_step: FunnelStep | null;
  outcome_kind: OutcomeKind | null;
};

export type PipelineStageEntry = PipelineStageDefinition & { pipeline_count: number };
export type CreatePipelineStagePayload = Pick<PipelineStageDefinition, "code" | "phase" | "name"> & {
  terminal?: boolean;
  win_probability?: number | null;
  funnel_step?: FunnelStep | null;
};
// Omitting win_probability or funnel_step keeps the stored value; null clears it.
export type UpdatePipelineStagePayload = Pick<PipelineStageDefinition, "code" | "name" | "terminal"> & {
  win_probability?: number | null;
  funnel_step?: FunnelStep | null;
};

export type OutcomeReason = {
  code: string;
  kind: OutcomeKind;
  label: string;
  sort_order: number;
  active: boolean;
};

export async function listPipelineStages(
  options: { phase?: PipelinePhase } = {}
): Promise<ApiEnvelope<PipelineStageEntry[]>> {
  return callApi("/api/v2/pipeline-stages", { token: await getSessionToken(), body: options });
}

export async function createPipelineStage(payload: CreatePipelineStagePayload): Promise<ApiEnvelope<PipelineStageDefinition>> {
  return callApi("/api/v2/pipeline-stages/create", { token: await getSessionToken(), body: payload });
}

export async function updatePipelineStage(payload: UpdatePipelineStagePayload): Promise<ApiEnvelope<PipelineStageDefinition>> {
  return callApi("/api/v2/pipeline-stages/update", { token: await getSessionToken(), body: payload });
}

export async function reorderPipelineStages(payload: { phase: PipelinePhase; codes: PipelineStage[] }): Promise<ApiEnvelope<PipelineStageDefinition[]>> {
  return callApi("/api/v2/pipeline-stages/reorder", { token: await getSessionToken(), body: payload });
}

export async function listOutcomeReasons(
  options: { kind?: OutcomeKind; include_inactive?: boolean } = {}
): Promise<ApiEnvelope<OutcomeReason[]>> {
  return callApi("/api/v2/pipeline-outcome-reasons", { token: await getSessionToken(), body: options });
}

export async function createOutcomeReason(payload: { code: string; kind: OutcomeKind; label: string }): Promise<ApiEnvelope<OutcomeReason>> {
  return callApi("/api/v2/pipeline-outcome-reasons/create", { token: await getSessionToken(), body: payload });
}

export async function updateOutcomeReason(payload: { code: string; label: string; active: boolean }): Promise<ApiEnvelope<OutcomeReason>> {
  return callApi("/api/v2/pipeline-outcome-reasons/update", { token: await getSessionToken(), body: payload });
}

export async function deletePipelineStage(payload: { code: PipelineStage; transfer_to: PipelineStage }): Promise<ApiEnvelope<{ code: PipelineStage; transfer_to: PipelineStage; transferred: number }>> {
  return callApi("/api/v2/pipeline-stages/delete", { token: await getSessionToken(), body: payload });
}

export type CompanyData = {
  id: number;
  name: string;
  normalized_name: string;
  legal_identifier: string | null;
  industry_id: number | null;
  lead_source: LeadSource | null;
  lead_channel: LeadChannel | null;
  website_url: string | null;
  image_url: string | null;
  employee_band: EmployeeBand | null;
  created_at: string;
  updated_at: string;
};

export type ContactData = {
  id: number;
  company_id: number;
  company_name: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  job_title: string | null;
  primary: boolean;
  created_at: string;
  updated_at: string;
};

// The company's primary contact, or its earliest one when none is flagged primary.
export type PipelineContactData = {
  id: number;
  full_name: string;
  email: string | null;
  phone: string | null;
};

export type PipelineData = {
  id: number;
  company_id: number;
  company_name: string;
  company_image_url: string | null;
  employee_band: EmployeeBand | null;
  sales_owner_id: string;
  sales_owner_name: string;
  lead_source: LeadSource | null;
  lead_channel: LeadChannel | null;
  primary_contact: PipelineContactData | null;
  stage: PipelineStage;
  phase: PipelinePhase;
  terminal: boolean;
  estimated_value: number;
  expected_close_date: string | null;
  qualified_at: string | null;
  meeting_booked_at: string | null;
  closed_at: string | null;
  outcome_reason_code: string | null;
  next_step: string | null;
  next_step_due: string | null;
  win_probability: number | null;
  created_at: string;
  updated_at: string;
};

export type PipelineStageHistoryData = {
  id: number;
  from_stage: PipelineStage | null;
  to_stage: PipelineStage;
  changed_by: string;
  changed_by_name: string;
  changed_by_avatar: string | null;
  note: string | null;
  created_at: string;
};

export type CompanyForm = {
  name: string;
  industry_id?: number | null;
  lead_source: LeadSource;
  lead_channel?: LeadChannel | null;
  legal_identifier?: string | null;
  website_url?: string | null;
  image_url?: string | null;
  employee_band?: EmployeeBand | null;
};

export type ContactForm = {
  full_name: string;
  email?: string | null;
  phone?: string | null;
  job_title?: string | null;
  primary?: boolean;
};

export type ListCompaniesOptions = {
  keyword?: string;
  lead_source?: LeadSource;
  lead_channel?: LeadChannel;
  page?: number;
  page_size?: number;
};

export type ListPipelinesOptions = {
  phase: PipelinePhase;
  stage?: PipelineStage;
  lead_source?: LeadSource;
  lead_channel?: LeadChannel;
  sales_owner_id?: string;
  keyword?: string;
  // Both bounds are inclusive YYYY-MM-DD calendar days, read in Asia/Jakarta.
  created_from?: string;
  created_to?: string;
  page?: number;
  page_size?: number;
};

// The last card a board column shows; its next chunk starts right after it.
export type PipelineBoardCursor = { updated_at: string; id: number };

export type PipelineBoardFilters = Omit<ListPipelinesOptions, "phase" | "stage" | "page" | "page_size">;

export type PipelineBoardOptions = PipelineBoardFilters & {
  stages: PipelineStage[];
  per_stage?: number;
  after?: PipelineBoardCursor;
};

export type PipelineBoardColumn = {
  stage: PipelineStage;
  total: number;
  has_more: boolean;
  list: PipelineData[];
};

export type PipelineWeekOptions = Omit<ListPipelinesOptions, "page" | "page_size"> & {
  weeks?: number;
};

export type PipelineWeekData = {
  week_start: string;
  week_end: string;
  total_leads: number;
  inbound_leads: number;
  outbound_leads: number;
};

export type CreatePipelinePayload = {
  company_id?: number;
  new_company?: CompanyForm;
  new_contact?: ContactForm;
  sales_owner_id?: string;
  stage?: PipelineStage;
  estimated_value?: number;
  expected_close_date?: string | null;
  outcome_reason_code?: string | null;
  next_step?: string | null;
  next_step_due?: string | null;
};

export type InboundLeadPayload = {
  company_name: string;
  submission_id?: string;
  whatsapp_opt_in?: boolean;
  industry_id?: number | null;
  website_url?: string | null;
  contact: {
    full_name: string;
    email?: string | null;
    phone?: string | null;
    job_title?: string | null;
  };
  lead_channel?: LeadChannel | null;
  // Without lead_channel, the API derives the channel from this first touch.
  attribution?: LeadAttribution | null;
  note?: string | null;
};

export type LeadAttribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
  gad_source?: string;
  gad_campaignid?: string;
  landing_page?: string;
  referrer?: string;
  first_seen_at?: string;
};

// The response withholds owner fields on purpose, so the landing page never sees internal staff.
export type InboundLeadData = {
  id: number;
  company_id: number;
  company_name: string;
  contact_id: number;
  lead_source: LeadSource;
  lead_channel: LeadChannel | null;
  stage: PipelineStage;
  phase: PipelinePhase;
  created_at: string;
};

export type UpdatePipelinePayload = {
  id: number;
  company_id: number;
  sales_owner_id: string;
  stage: PipelineStage;
  estimated_value: number;
  expected_close_date?: string | null;
  stage_note?: string | null;
  // Full replace like expected_close_date: send the stored values back or they are cleared.
  outcome_reason_code: string | null;
  next_step: string | null;
  next_step_due: string | null;
};

async function token() {
  return getSessionToken();
}

export async function listCompanies(
  options: ListCompaniesOptions = {}
): Promise<ApiEnvelope<ApiList<CompanyData>>> {
  return callApi("/api/v2/companies", {
    token: await token(),
    body: options,
  });
}

export async function getCompanyDetails(
  id: number
): Promise<
  ApiEnvelope<CompanyData & {
    contacts: ContactData[];
    pipeline: PipelineData | null;
  }>
> {
  return callApi("/api/v2/companies/details", {
    token: await token(),
    body: { id },
  });
}

export async function createCompany(
  company: CompanyForm
): Promise<ApiEnvelope<CompanyData>> {
  return callApi("/api/v2/companies/create", {
    token: await token(),
    body: { company },
  });
}

export async function updateCompany(payload: {
  id: number;
  company: CompanyForm;
}): Promise<ApiEnvelope<CompanyData>> {
  return callApi("/api/v2/companies/update", {
    token: await token(),
    body: payload,
  });
}

export async function deleteCompany(id: number): Promise<ApiEnvelope<null>> {
  return callApi("/api/v2/companies/delete", {
    token: await token(),
    body: { id },
  });
}

export async function createContact(payload: {
  company_id: number;
  contact: ContactForm;
}): Promise<ApiEnvelope<ContactData>> {
  return callApi("/api/v2/contacts/create", {
    token: await token(),
    body: payload,
  });
}

export async function updateContact(payload: {
  id: number;
  company_id: number;
  contact: ContactForm;
}): Promise<ApiEnvelope<ContactData>> {
  return callApi("/api/v2/contacts/update", {
    token: await token(),
    body: payload,
  });
}

export async function listPipelines(
  options: ListPipelinesOptions
): Promise<ApiEnvelope<ApiList<PipelineData>>> {
  return callApi("/api/v2/pipelines", {
    token: await token(),
    body: options,
  });
}

// Every column of a kanban board in one call; with `after`, the next chunk of the one column.
export async function getPipelineBoard(
  options: PipelineBoardOptions
): Promise<ApiEnvelope<{ stages: PipelineBoardColumn[] }>> {
  return callApi("/api/v2/pipelines/board", {
    token: await token(),
    body: options,
  });
}

// Counts every matching lead per week, not just the page the list would return.
export async function listPipelineWeeks(
  options: PipelineWeekOptions
): Promise<ApiEnvelope<ApiList<PipelineWeekData>>> {
  return callApi("/api/v2/pipelines/weekly", {
    token: await token(),
    body: options,
  });
}

export async function getPipelineDetails(
  id: number
): Promise<
  ApiEnvelope<Omit<PipelineData, "company_image_url" | "primary_contact"> & {
    stage_history: PipelineStageHistoryData[];
    whatsapp_first_contact: WhatsAppFirstContact | null;
  }>
> {
  return callApi("/api/v2/pipelines/details", {
    token: await token(),
    body: { id },
  });
}

export type WhatsAppFirstContact = {
  state: "not_requested" | "invalid_phone" | "ready" | "lookup_unavailable" | "waiting_reply" | "inbound_received" | "existing_chat";
  conversation_id: string | null;
  phone: string | null;
  message: string | null;
  sent_at: string | null;
  mode: "ai" | "human" | null;
};

export async function markWhatsAppFirstContactSent(id: number): Promise<ApiEnvelope<null>> {
  return callApi("/api/v2/pipelines/whatsapp-first-contact/mark-sent", {
    token: await token(),
    body: { id },
  });
}

export async function createPipeline(
  payload: CreatePipelinePayload
): Promise<ApiEnvelope<PipelineData>> {
  return callApi("/api/v2/pipelines/create", {
    token: await token(),
    body: payload,
  });
}

export async function updatePipeline(
  payload: UpdatePipelinePayload
): Promise<ApiEnvelope<PipelineData>> {
  return callApi("/api/v2/pipelines/update", {
    token: await token(),
    body: payload,
  });
}

// The only sales endpoint with no signed-in user: it authenticates with the static client secret.
export async function createInboundLead(
  payload: InboundLeadPayload
): Promise<ApiEnvelope<InboundLeadData>> {
  return callApi("/api/v2/pipelines/create-inbound", {
    token: clientSecret(),
    body: payload,
  });
}

export async function deletePipeline(id: number): Promise<ApiEnvelope<null>> {
  return callApi("/api/v2/pipelines/delete", {
    token: await token(),
    body: { id },
  });
}

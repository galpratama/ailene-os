import "server-only";

import { callApi, type ApiEnvelope, type ApiList } from "./api";
import { getSessionToken } from "./session";
import type {
  CurriculumContent,
  CurriculumPackage,
  ManualQuotation,
  ManualQuotationContent,
  QuotationDocumentEvent,
  QuotationInput,
  RepositoryKind,
  SurveyInputOption,
} from "@/lib/quotation-engine";

// "approved" is final: an approved quotation goes to the client right away.
export type QuotationStatus =
  "draft" | "manager_review" | "needs_revision" | "approved";
export type QuotationSourceType = "package" | "custom";
export type QuotationPackage = "foundation" | "intensive" | "sprint";
export type QuotationMateriLevel = "std" | "ringan" | "dalam";
export type QuotationSessionFormat = "offline" | "online";
export type QuotationTrainerTier = "certified" | "specialist" | "lead";
export type QuotationApprovalDecision = "approved" | "needs_revision";

// margin_pct and the other cost figures are null for anyone but an administrator.
export type QuotationListItem = {
  id: number;
  pipeline_id: number;
  company_id: number;
  company_name: string;
  company_image_url: string | null;
  version: number;
  is_current: boolean;
  status: QuotationStatus;
  source_type: QuotationSourceType;
  package_type: QuotationPackage | null;
  net_value: number;
  invoice_amount: number;
  margin_pct: number | null;
  requires_review: boolean;
  created_by_id: string;
  created_by_name: string;
  created_by_avatar: string | null;
  created_at: string;
  updated_at: string;
};

export type QuotationLineItem = {
  id: number;
  order_index: number;
  format: QuotationSessionFormat;
  sesi: number;
  peserta: number;
  trainer: QuotationTrainerTier;
};

export type QuotationApproval = {
  id: number;
  decision: QuotationApprovalDecision;
  reason: string | null;
  actor_id: string;
  actor_name: string;
  created_at: string;
};

export type QuotationDetails = Omit<QuotationListItem, "margin_pct"> & {
  materi: QuotationMateriLevel;
  bd_pct: number;
  dc_pct: number;
  addon_assessment: boolean;
  addon_klinik: boolean;
  addon_klinik_sesi: number;
  addon_rekaman: boolean;
  addon_sertifikat: boolean;
  addon_sertifikat_qty: number;
  addon_perjalanan: boolean;
  addon_perjalanan_rp: number;
  subtotal: number;
  discount: number;
  pph_tax: number;
  trainer_cost: number | null;
  addons_cost: number | null;
  bd_fee: number | null;
  ops_fee: number | null;
  amo_fee: number | null;
  total_cost: number | null;
  net_profit: number | null;
  margin_pct: number | null;
  line_items: QuotationLineItem[];
  approvals: QuotationApproval[];
};

export type ListQuotationsOptions = {
  pipeline_id?: number;
  status?: QuotationStatus;
  page?: number;
  page_size?: number;
};

// Pricing inputs only; the API computes every money figure and requires_review itself.
export type QuotationPricingPayload = {
  source_type: QuotationSourceType;
  package_type?: QuotationPackage | null;
  materi: QuotationMateriLevel;
  bd_pct: number;
  dc_pct: number;
  addon_assessment: boolean;
  addon_klinik: boolean;
  addon_klinik_sesi: number;
  addon_rekaman: boolean;
  addon_sertifikat: boolean;
  addon_sertifikat_qty: number;
  addon_perjalanan: boolean;
  addon_perjalanan_rp: number;
  days: {
    format: QuotationSessionFormat;
    sesi: number;
    peserta: number;
    trainer: QuotationTrainerTier;
  }[];
};

export type CreateQuotationPayload = QuotationPricingPayload & {
  pipeline_id: number;
};
export type UpdateQuotationPayload = QuotationPricingPayload & { id: number };

export type DecideQuotationPayload = {
  id: number;
  decision: QuotationApprovalDecision;
  reason?: string;
};

async function token() {
  return getSessionToken();
}

export async function listQuotations(
  options: ListQuotationsOptions = {},
): Promise<ApiEnvelope<ApiList<QuotationListItem>>> {
  return callApi("/api/v2/quotations", {
    token: await token(),
    body: options,
  });
}

export async function getQuotationDetails(
  id: number,
): Promise<ApiEnvelope<QuotationDetails>> {
  return callApi("/api/v2/quotations/details", {
    token: await token(),
    body: { id },
  });
}

export async function createQuotation(
  payload: CreateQuotationPayload,
): Promise<ApiEnvelope<QuotationDetails>> {
  return callApi("/api/v2/quotations/create", {
    token: await token(),
    body: payload,
  });
}

export async function updateQuotation(
  payload: UpdateQuotationPayload,
): Promise<ApiEnvelope<QuotationDetails>> {
  return callApi("/api/v2/quotations/update", {
    token: await token(),
    body: payload,
  });
}

export async function submitQuotation(
  id: number,
): Promise<ApiEnvelope<QuotationDetails>> {
  return callApi("/api/v2/quotations/submit", {
    token: await token(),
    body: { id },
  });
}

export async function decideQuotation(
  payload: DecideQuotationPayload,
): Promise<ApiEnvelope<QuotationDetails>> {
  return callApi("/api/v2/quotations/decide", {
    token: await token(),
    body: payload,
  });
}

export async function deleteQuotation(id: number): Promise<ApiEnvelope<null>> {
  return callApi("/api/v2/quotations/delete", {
    token: await getSessionToken(),
    body: { id },
  });
}

export type ManualListOptions = {
  pipeline_id?: number;
  page?: number;
  page_size?: number;
};
export type ManualVersionPayload = { id: number; expected_revision: number };
export type AddQuotationInputPayload = {
  pipeline_id: number;
  kind: RepositoryKind;
  title: string;
  body?: string;
  survey_campaign_id?: number;
  filename?: string;
  file_base64?: string;
};
export type SaveCurriculumPayload = {
  id?: number;
  expected_revision?: number;
  name: string;
  content: CurriculumContent;
};
export type QuotationFile = {
  base64: string;
  mime_type: string;
  filename?: string;
};

export async function listManualQuotations(
  options: ManualListOptions = {},
): Promise<ApiEnvelope<ApiList<ManualQuotation>>> {
  return callApi("/api/v2/quotations/manual", {
    token: await token(),
    body: options,
  });
}
export async function getManualQuotation(
  id: number,
): Promise<ApiEnvelope<ManualQuotation>> {
  return callApi("/api/v2/quotations/manual/details", {
    token: await token(),
    body: { id },
  });
}
export async function createManualQuotation(payload: {
  pipeline_id: number;
  content: ManualQuotationContent;
}): Promise<ApiEnvelope<ManualQuotation>> {
  return callApi("/api/v2/quotations/manual/create", {
    token: await token(),
    body: payload,
  });
}
export async function updateManualQuotation(
  payload: ManualVersionPayload & { content: ManualQuotationContent },
): Promise<ApiEnvelope<ManualQuotation>> {
  return callApi("/api/v2/quotations/manual/update", {
    token: await token(),
    body: payload,
  });
}
export async function markManualQuotationSent(
  payload: ManualVersionPayload & { pdf_base64: string },
): Promise<ApiEnvelope<ManualQuotation>> {
  return callApi("/api/v2/quotations/manual/send", {
    token: await token(),
    body: payload,
  });
}
export async function reviseManualQuotation(
  payload: ManualVersionPayload,
): Promise<ApiEnvelope<ManualQuotation>> {
  return callApi("/api/v2/quotations/manual/revise", {
    token: await token(),
    body: payload,
  });
}
export async function setManualQuotationOutcome(
  payload: ManualVersionPayload & { status: "accepted" | "rejected" },
): Promise<ApiEnvelope<ManualQuotation>> {
  return callApi("/api/v2/quotations/manual/outcome", {
    token: await token(),
    body: payload,
  });
}
export async function getManualQuotationPdf(
  id: number,
): Promise<ApiEnvelope<QuotationFile>> {
  return callApi("/api/v2/quotations/manual/pdf", {
    token: await token(),
    body: { id },
  });
}
export async function listManualQuotationEvents(
  id: number,
): Promise<ApiEnvelope<{ list: QuotationDocumentEvent[] }>> {
  return callApi("/api/v2/quotations/manual/events", {
    token: await token(),
    body: { id },
  });
}
export async function listQuotationInputs(
  options: ManualListOptions & { pipeline_id: number },
): Promise<ApiEnvelope<ApiList<QuotationInput>>> {
  return callApi("/api/v2/quotations/repository", {
    token: await token(),
    body: options,
  });
}
export async function addQuotationInput(
  payload: AddQuotationInputPayload,
): Promise<ApiEnvelope<QuotationInput>> {
  return callApi("/api/v2/quotations/repository/add", {
    token: await token(),
    body: payload,
  });
}
export async function getQuotationInputFile(
  id: number,
): Promise<ApiEnvelope<QuotationFile>> {
  return callApi("/api/v2/quotations/repository/file", {
    token: await token(),
    body: { id },
  });
}
export async function searchQuotationSurveys(payload: {
  pipeline_id: number;
  keyword: string;
}): Promise<ApiEnvelope<{ list: SurveyInputOption[] }>> {
  return callApi("/api/v2/quotations/repository/surveys", {
    token: await token(),
    body: payload,
  });
}
export async function listQuotationCurriculum(
  options: { keyword?: string; page?: number; page_size?: number } = {},
): Promise<ApiEnvelope<ApiList<CurriculumPackage>>> {
  return callApi("/api/v2/quotations/curriculum", {
    token: await token(),
    body: options,
  });
}
export async function saveQuotationCurriculum(
  payload: SaveCurriculumPayload,
): Promise<ApiEnvelope<CurriculumPackage>> {
  return callApi("/api/v2/quotations/curriculum/save", {
    token: await token(),
    body: payload,
  });
}

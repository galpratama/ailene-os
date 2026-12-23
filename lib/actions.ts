"use server";

import * as whatsappApi from "@/apis/whatsapp";

export async function listWhatsAppAgents(page = 1, keyword = "") { return whatsappApi.listWhatsAppAgents(page, keyword); }
export async function getWhatsAppAgent(id: string) { return whatsappApi.getWhatsAppAgent(id); }
export async function listWhatsAppAgentModels(page = 1, keyword = "") { return whatsappApi.listWhatsAppAgentModels(page, keyword); }
export async function createWhatsAppAgent(name: string) { return whatsappApi.createWhatsAppAgent(name); }
export async function updateWhatsAppAgent(payload: whatsappApi.WhatsAppAgentUpdate) { return whatsappApi.updateWhatsAppAgent(payload); }
export async function selectActiveWhatsAppAgent(payload: { id: string | null; config_version?: number; expected_active_agent_id: string | null }) { return whatsappApi.selectActiveWhatsAppAgent(payload); }
export async function listWhatsAppAgentKnowledge(agentId: string, page = 1) { return whatsappApi.listWhatsAppAgentKnowledge(agentId, page); }
export async function saveWhatsAppAgentKnowledge(payload: whatsappApi.WhatsAppAgentKnowledgeSave) { return whatsappApi.saveWhatsAppAgentKnowledge(payload); }

export async function getWhatsAppWorkspace() { return whatsappApi.getWhatsAppWorkspace(); }
export async function listWhatsAppConversations(page = 1, keyword = "") { return whatsappApi.listWhatsAppConversations(page, keyword); }
export async function listWhatsAppChats(conversationId: string, page = 1) { return whatsappApi.listWhatsAppChats(conversationId, page); }
export async function markWhatsAppRead(conversationId: string) { return whatsappApi.markWhatsAppRead(conversationId); }
export async function sendWhatsAppMessage(conversationId: string, message: string, replyToId?: string) { return whatsappApi.sendWhatsAppMessage(conversationId, message, replyToId); }
export async function getWhatsAppLead(conversationId: string) { return whatsappApi.getWhatsAppLead(conversationId); }
export async function changeWhatsAppMode(conversationId: string, mode: whatsappApi.WhatsAppLead["mode"]) { return whatsappApi.changeWhatsAppMode(conversationId, mode); }
export async function updateWhatsAppLead(conversationId: string, changes: { stage_id?: string | null; note?: string | null }) { return whatsappApi.updateWhatsAppLead(conversationId, changes); }
export async function getWhatsAppSalesLink(conversationId: string) { return whatsappApi.getWhatsAppSalesLink(conversationId); }
export async function listWhatsAppSalesLinkCandidates(conversationId: string, keyword = "") { return whatsappApi.listWhatsAppSalesLinkCandidates(conversationId, keyword); }
export async function saveWhatsAppSalesLink(conversationId: string, pipelineId: number) { return whatsappApi.saveWhatsAppSalesLink(conversationId, pipelineId); }
export async function deleteWhatsAppSalesLink(conversationId: string) { return whatsappApi.deleteWhatsAppSalesLink(conversationId); }
export async function getWhatsAppAnalytics(range: whatsappApi.WhatsAppRange) { return whatsappApi.getWhatsAppAnalytics(range); }
export async function getWhatsAppUnanswered(range: whatsappApi.WhatsAppRange, page = 1) { return whatsappApi.getWhatsAppUnanswered(range, page); }

import * as quotationEngineApi from "@/apis/quotations";
import type { ManualQuotationContent } from "@/lib/quotation-engine";
import { createUploadUrl as createUploadUrlApi, type CreateUploadUrlPayload } from "@/apis/storage";

export async function listManualQuotations(options: quotationEngineApi.ManualListOptions = {}) { return quotationEngineApi.listManualQuotations(options); }
export async function getManualQuotation(id: number) { return quotationEngineApi.getManualQuotation(id); }
export async function createManualQuotation(payload: { pipeline_id: number; content: ManualQuotationContent }) { return quotationEngineApi.createManualQuotation(payload); }
export async function updateManualQuotation(payload: quotationEngineApi.ManualVersionPayload & { content: ManualQuotationContent }) { return quotationEngineApi.updateManualQuotation(payload); }
export async function markManualQuotationSent(payload: quotationEngineApi.ManualVersionPayload & { pdf_base64: string }) { return quotationEngineApi.markManualQuotationSent(payload); }
export async function reviseManualQuotation(payload: quotationEngineApi.ManualVersionPayload) { return quotationEngineApi.reviseManualQuotation(payload); }
export async function setManualQuotationOutcome(payload: quotationEngineApi.ManualVersionPayload & { status: "accepted" | "rejected" }) { return quotationEngineApi.setManualQuotationOutcome(payload); }
export async function getManualQuotationPdf(id: number) { return quotationEngineApi.getManualQuotationPdf(id); }
export async function listManualQuotationEvents(id: number) { return quotationEngineApi.listManualQuotationEvents(id); }
export async function listQuotationInputs(options: quotationEngineApi.ManualListOptions & { pipeline_id: number }) { return quotationEngineApi.listQuotationInputs(options); }
export async function addQuotationInput(payload: quotationEngineApi.AddQuotationInputPayload) { return quotationEngineApi.addQuotationInput(payload); }
export async function getQuotationInputFile(id: number) { return quotationEngineApi.getQuotationInputFile(id); }
export async function searchQuotationSurveys(payload: { pipeline_id: number; keyword: string }) { return quotationEngineApi.searchQuotationSurveys(payload); }
export async function listQuotationCurriculum(options: { keyword?: string; page?: number; page_size?: number } = {}) { return quotationEngineApi.listQuotationCurriculum(options); }
export async function saveQuotationCurriculum(payload: quotationEngineApi.SaveCurriculumPayload) { return quotationEngineApi.saveQuotationCurriculum(payload); }

import { headers } from "next/headers";
import {
  createSurveyCampaign as createSurveyCampaignApi,
  generateSurveySummary as generateSurveySummaryApi,
  getSurveyCampaignDetails as getSurveyCampaignDetailsApi,
  listSurveyCampaigns as listSurveyCampaignsApi,
  listSurveyResponses as listSurveyResponsesApi,
  retrySurveyMediaTranscription as retrySurveyMediaTranscriptionApi,
  createPublicSurveyVoiceUploadUrl as createPublicSurveyVoiceUploadUrlApi,
  submitPublicSurveyResponse as submitPublicSurveyResponseApi,
  updateSurveyCampaign as updateSurveyCampaignApi,
  updateSurveyMediaTranscript as updateSurveyMediaTranscriptApi,
  updateSurveySummary as updateSurveySummaryApi,
  type PublicSubmitSurveyPayload,
  type PublicVoiceUploadPayload,
  type SurveyCampaignStatus,
  type SurveySummaryStatus,
} from "@/apis/pre-training-survey";
import {
  getRevenueAdDetail as getRevenueAdDetailApi,
  getRevenueAds as getRevenueAdsApi,
  getRevenueBDR as getRevenueBDRApi,
  getRevenueCampaigns as getRevenueCampaignsApi,
  getRevenueDataHealth as getRevenueDataHealthApi,
  getRevenueFunnel as getRevenueFunnelApi,
  getRevenueGoogleAds as getRevenueGoogleAdsApi,
  getRevenueGtmChannels as getRevenueGtmChannelsApi,
  getRevenueGtmCreatives as getRevenueGtmCreativesApi,
  getRevenueGtmMonthly as getRevenueGtmMonthlyApi,
  getRevenueGtmPaid as getRevenueGtmPaidApi,
  getRevenueLeadFlow as getRevenueLeadFlowApi,
  getRevenueOpenPipeline as getRevenueOpenPipelineApi,
  getRevenueOutcomeReasons as getRevenueOutcomeReasonsApi,
  getRevenueOverview as getRevenueOverviewApi,
  getRevenuePivot as getRevenuePivotApi,
  getRevenueSDR as getRevenueSDRApi,
  getRevenueSources as getRevenueSourcesApi,
  getRevenueTeamTasks as getRevenueTeamTasksApi,
  getRevenueWeeklySources as getRevenueWeeklySourcesApi,
  getRevenueWeeklyTrend as getRevenueWeeklyTrendApi,
  getRevenuePlan as getRevenuePlanApi,
  getRevenueCash as getRevenueCashApi,
  listRevenueTargets as listRevenueTargetsApi,
  createRevenueTarget as createRevenueTargetApi,
  updateRevenueTarget as updateRevenueTargetApi,
  deleteRevenueTarget as deleteRevenueTargetApi,
  type RevenueOpenPipelinePayload,
  type RevenuePeriodPayload,
  type RevenueTargetPayload,
} from "@/apis/revenue";
import {
  createInvoice as createInvoiceApi,
  deleteInvoice as deleteInvoiceApi,
  getInvoiceBilling as getInvoiceBillingApi,
  getInvoiceDetails as getInvoiceDetailsApi,
  listInvoices as listInvoicesApi,
  updateInvoice as updateInvoiceApi,
  type CreateInvoicePayload,
  type ListInvoicesOptions,
  type UpdateInvoicePayload,
} from "@/apis/invoices";
import {
  createTask as createTaskApi,
  deleteTask as deleteTaskApi,
  getTaskDetails as getTaskDetailsApi,
  listTasks as listTasksApi,
  updateTask as updateTaskApi,
  listSubtasks as listSubtasksApi,
  createSubtask as createSubtaskApi,
  updateSubtask as updateSubtaskApi,
  deleteSubtask as deleteSubtaskApi,
  type UpdateSubtaskPayload,
  type CreateTaskPayload,
  type ListTasksOptions,
  type UpdateTaskPayload,
} from "@/apis/tasks";
import {
  createArticle as createArticleApi,
  createArticleCategory as createArticleCategoryApi,
  deleteArticle as deleteArticleApi,
  deleteArticleCategory as deleteArticleCategoryApi,
  getArticleDetails as getArticleDetailsApi,
  listArticleCategories as listArticleCategoriesApi,
  listArticles as listArticlesApi,
  updateArticle as updateArticleApi,
  updateArticleCategory as updateArticleCategoryApi,
  type ArticleCategoryPayload,
  type CreateArticlePayload,
  type UpdateArticlePayload,
} from "@/apis/articles";
import {
  createKnowledgeDivision as createKnowledgeDivisionApi,
  createKnowledgeItem as createKnowledgeItemApi,
  deleteKnowledgeDivision as deleteKnowledgeDivisionApi,
  deleteKnowledgeItem as deleteKnowledgeItemApi,
  updateKnowledgeDivision as updateKnowledgeDivisionApi,
  updateKnowledgeItem as updateKnowledgeItemApi,
  type CreateKnowledgeItemPayload,
  type KnowledgeDivisionPayload,
  type UpdateKnowledgeItemPayload,
} from "@/apis/knowledge";
import {
  getTrackingAileneReferrals as getTrackingAileneReferralsApi,
  getTrackingFunnel as getTrackingFunnelApi,
  getTrackingOverview as getTrackingOverviewApi,
  getTrackingSources as getTrackingSourcesApi,
  getWarehouseAnalytics as getWarehouseAnalyticsApi,
  getHomeExperiment as getHomeExperimentApi,
  type HomeExperimentPayload,
  type TrackingPeriodPayload,
  type WarehouseAnalyticsPayload,
} from "@/apis/analytics";
import { loginWithGoogle as loginWithGoogleApi } from "@/apis/auth";
import { listLmsDemoDaySubmissions as listLmsDemoDaySubmissionsApi, type LmsDemoDayFilters } from "@/apis/lms-demo-day";
import {
  getLmsWorkflowDetails as getLmsWorkflowDetailsApi,
  listLmsWorkflowSubmissions as listLmsWorkflowSubmissionsApi,
  type ListLmsWorkflowSubmissionsOptions,
} from "@/apis/lms-workflows";
import {
  createLmsProject as createLmsProjectApi,
  deleteLmsProject as deleteLmsProjectApi,
  getLmsProject as getLmsProjectApi,
  exportLmsProject as exportLmsProjectApi,
  type LmsProjectExportPayload,
  listLmsProjects as listLmsProjectsApi,
  updateLmsProject as updateLmsProjectApi,
  listLmsLevels as listLmsLevelsApi,
  listLmsChapterSessions as listLmsChapterSessionsApi,
  updateLmsChapter as updateLmsChapterApi,
  deleteLmsChapter as deleteLmsChapterApi,
  createLmsSchedule as createLmsScheduleApi,
  updateLmsSchedule as updateLmsScheduleApi,
  deleteLmsSchedule as deleteLmsScheduleApi,
  listLmsChapterContents as listLmsChapterContentsApi,
  listLmsProjectContents as listLmsProjectContentsApi,
  saveLmsChapterContent as saveLmsChapterContentApi,
  deleteLmsChapterContent as deleteLmsChapterContentApi,
  getLmsChapterAnalytics as getLmsChapterAnalyticsApi,
  listLmsTools as listLmsToolsApi,
  listLmsChapterTasks as listLmsChapterTasksApi,
  listLmsProjectTasks as listLmsProjectTasksApi,
  getLmsChapterTask as getLmsChapterTaskApi,
  createLmsChapterTask as createLmsChapterTaskApi,
  updateLmsChapterTask as updateLmsChapterTaskApi,
  deleteLmsChapterTask as deleteLmsChapterTaskApi,
  listAllLmsChapterTaskSubmissions as listAllLmsChapterTaskSubmissionsApi,
  listLmsTaskSubmissions as listLmsTaskSubmissionsApi,
  reviewLmsTaskSubmission as reviewLmsTaskSubmissionApi,
  type LmsTaskSubmissionFilters,
  type LmsContentKind,
  type LmsProjectContentKind,
  type LmsContentTarget,
  type LmsChapterPayload,
  type LmsChapterRef,
  type CreateLmsSchedulePayload,
  type LmsSchedulePayload,
  type LmsScheduleRef,
  type LmsContentPayload,
  type LmsChapterTaskPayload,
  createLmsGroup as createLmsGroupApi,
  deleteLmsGroup as deleteLmsGroupApi,
  deleteLmsMember as deleteLmsMemberApi,
  getLmsMember as getLmsMemberApi,
  listLmsMemberMetrics as listLmsMemberMetricsApi,
  inviteLmsMember as inviteLmsMemberApi,
  updateLmsGroup as updateLmsGroupApi,
  updateLmsMember as updateLmsMemberApi,
  type InviteLmsMemberPayload,
  getLmsInsightsOverview as getLmsInsightsOverviewApi,
  getLmsPreAssessmentInsights as getLmsPreAssessmentInsightsApi,
  getLmsGuidedInsights as getLmsGuidedInsightsApi,
  getLmsReviewInsights as getLmsReviewInsightsApi,
  getLmsTestInsights as getLmsTestInsightsApi,
  getLmsQuizInsights as getLmsQuizInsightsApi,
  type LmsInsightsFilter,
  type CreateLmsProjectPayload,
  type UpdateLmsProjectPayload,
  type UpdateLmsMemberPayload,
} from "@/apis/lms";
import { listIndustries as listIndustriesApi, type ListIndustriesOptions } from "@/apis/lookup";
import {
  createQuotation as createQuotationApi,
  decideQuotation as decideQuotationApi,
  deleteQuotation as deleteQuotationApi,
  getQuotationDetails as getQuotationDetailsApi,
  listQuotations as listQuotationsApi,
  submitQuotation as submitQuotationApi,
  updateQuotation as updateQuotationApi,
  type CreateQuotationPayload,
  type DecideQuotationPayload,
  type ListQuotationsOptions,
  type UpdateQuotationPayload,
} from "@/apis/quotations";
import {
  getUnreadNotificationCount as getUnreadNotificationCountApi,
  listNotifications as listNotificationsApi,
  markAllNotificationsRead as markAllNotificationsReadApi,
  markNotificationRead as markNotificationReadApi,
  type ListNotificationsOptions,
} from "@/apis/notifications";
import { logoutUser as logoutUserApi } from "@/apis/session";
import {
  applyAsTrainer as applyAsTrainerApi,
  createTrainer as createTrainerApi,
  createTrainerSpecialization as createTrainerSpecializationApi,
  deleteTrainerSpecialization as deleteTrainerSpecializationApi,
  getTrainerDetails as getTrainerDetailsApi,
  getTrainerSummary as getTrainerSummaryApi,
  listSpecializationOptions as listSpecializationOptionsApi,
  listTrainerSpecializations as listTrainerSpecializationsApi,
  listTrainers as listTrainersApi,
  updateCertificationStep as updateCertificationStepApi,
  updateScreeningScore as updateScreeningScoreApi,
  updateScreeningStep as updateScreeningStepApi,
  updateTrainer as updateTrainerApi,
  type CertificationStatus,
  type CertificationStep,
  type CreateTrainerPayload,
  type ListTrainersOptions,
  type ScreeningScorePayload,
  type ScreeningStatus,
  type ScreeningStep,
  type TrainerApplicationPayload,
  type UpdateTrainerPayload,
} from "@/apis/trainers";
import { createTeam as createTeamApi, listTeams as listTeamsApi } from "@/apis/teams";
import {
  listTrendingKeywords as listTrendingKeywordsApi,
  refreshTrendingKeywords as refreshTrendingKeywordsApi,
  type ListTrendingKeywordsOptions,
} from "@/apis/trending-keywords";
import {
  deleteSignal as deleteSignalApi,
  generateLinkedInSignals as generateLinkedInSignalsApi,
  listSignals as listSignalsApi,
  updateSignal as updateSignalApi,
  type ListSignalsOptions,
  type UpdateSignalPayload,
} from "@/apis/signals";
import {
  approveOutreachLeads as approveOutreachLeadsApi,
  getOutreachLeadDetails as getOutreachLeadDetailsApi,
  getOutreachStats as getOutreachStatsApi,
  listOutreachLeads as listOutreachLeadsApi,
  rejectOutreachLeads as rejectOutreachLeadsApi,
  type ListOutreachLeadsOptions,
} from "@/apis/outreach";
import {
  getUserDetails as getUserDetailsApi,
  inviteUser as inviteUserApi,
  listUsers as listUsersApi,
  reassignOwnership as reassignOwnershipApi,
  updateUser as updateUserApi,
  updateUserStatus as updateUserStatusApi,
  type InviteUserPayload,
  type ListUsersOptions,
  type UpdateUserPayload,
  type UserStatus,
} from "@/apis/users";
import { isSuccessStatus } from "@/lib/status_code";
import {
  compareDomains as compareDomainsApi,
  getDomainHistory as getDomainHistoryApi,
  getDomainOverview as getDomainOverviewApi,
  listDomainRankings as listDomainRankingsApi,
  listRankingSources as listRankingSourcesApi,
  listTrackedDomains as listTrackedDomainsApi,
  listKeywordRankings as listKeywordRankingsApi,
  listDomainKeywordRankings as listDomainKeywordRankingsApi,
  trackDomain as trackDomainApi,
  type RankingOptions,
  type TrackedOptions,
  type KeywordOptions,
  type DomainKeywordOptions,
} from "@/apis/domain-ranking";
import {
  createCompany as createCompanyApi,
  createPipelineStage as createPipelineStageApi,
  createOutcomeReason as createOutcomeReasonApi,
  listOutcomeReasons as listOutcomeReasonsApi,
  updateOutcomeReason as updateOutcomeReasonApi,
  updatePipelineStage as updatePipelineStageApi,
  reorderPipelineStages as reorderPipelineStagesApi,
  deletePipelineStage as deletePipelineStageApi,
  listPipelineStages as listPipelineStagesApi,
  createContact as createContactApi,
  createInboundLead as createInboundLeadApi,
  createPipeline as createPipelineApi,
  deleteCompany as deleteCompanyApi,
  deletePipeline as deletePipelineApi,
  getCompanyDetails as getCompanyDetailsApi,
  getPipelineDetails as getPipelineDetailsApi,
  markWhatsAppFirstContactSent as markWhatsAppFirstContactSentApi,
  listCompanies as listCompaniesApi,
  listPipelines as listPipelinesApi,
  getPipelineBoard as getPipelineBoardApi,
  listPipelineWeeks as listPipelineWeeksApi,
  updateCompany as updateCompanyApi,
  updateContact as updateContactApi,
  updatePipeline as updatePipelineApi,
  type CompanyForm,
  type CreatePipelineStagePayload,
  type OutcomeKind,
  type UpdatePipelineStagePayload,
  type PipelinePhase,
  type PipelineStage,
  type ContactForm,
  type CreatePipelinePayload,
  type InboundLeadPayload,
  type ListCompaniesOptions,
  type ListPipelinesOptions,
  type PipelineBoardOptions,
  type PipelineWeekOptions,
  type UpdatePipelinePayload,
} from "@/apis/sales";
import {
  submitTrilogySurvey as submitTrilogySurveyApi,
  type TrilogySurveyPayload,
} from "@/apis/trilogy-survey";

// The session JWT stays in the httpOnly cookie — the client only learns whether to navigate.
export async function loginWithGoogle(accessToken: string) {
  const result = await loginWithGoogleApi(accessToken);
  return { success: isSuccessStatus(result.status), message: result.message };
}

export async function logoutUser() {
  await logoutUserApi();
}

export async function listRankingSources() {
  return listRankingSourcesApi();
}

export async function listDomainRankings(options: RankingOptions) {
  return listDomainRankingsApi(options);
}

export async function getDomainOverview(domain: string) {
  return getDomainOverviewApi(domain);
}

export async function getDomainHistory(domain: string) {
  return getDomainHistoryApi(domain);
}

export async function compareDomains(domains: string[]) {
  return compareDomainsApi(domains);
}

export async function listTrackedDomains(options: TrackedOptions = {}) {
  return listTrackedDomainsApi(options);
}

export async function listKeywordRankings(options: KeywordOptions = {}) {
  return listKeywordRankingsApi(options);
}

export async function listDomainKeywordRankings(options: DomainKeywordOptions) {
  return listDomainKeywordRankingsApi(options);
}

export async function trackDomain(domain: string) {
  return trackDomainApi(domain);
}

export async function listUsers(options: ListUsersOptions = {}) {
  return listUsersApi(options);
}

export async function getUserDetails(id: string) {
  return getUserDetailsApi(id);
}

export async function inviteUser(payload: InviteUserPayload) {
  return inviteUserApi(payload);
}

export async function updateUser(payload: UpdateUserPayload) {
  return updateUserApi(payload);
}

export async function updateUserStatus(payload: {
  id: string;
  status: UserStatus;
  reason?: string;
}) {
  return updateUserStatusApi(payload);
}

export async function reassignOwnership(payload: {
  from_user_id: string;
  to_user_id: string;
  reason: string;
}) {
  return reassignOwnershipApi(payload);
}

export async function listTeams() {
  return listTeamsApi();
}

export async function createTeam(name: string) {
  return createTeamApi(name);
}

export async function listIndustries(options: ListIndustriesOptions = {}) {
  return listIndustriesApi(options);
}

export async function listCompanies(options: ListCompaniesOptions = {}) {
  return listCompaniesApi(options);
}

export async function listPipelineStages(options: { phase?: PipelinePhase } = {}) {
  return listPipelineStagesApi(options);
}

export async function listOutcomeReasons(options: { kind?: OutcomeKind; include_inactive?: boolean } = {}) {
  return listOutcomeReasonsApi(options);
}

export async function createOutcomeReason(payload: { code: string; kind: OutcomeKind; label: string }) {
  return createOutcomeReasonApi(payload);
}

export async function updateOutcomeReason(payload: { code: string; label: string; active: boolean }) {
  return updateOutcomeReasonApi(payload);
}

export async function createPipelineStage(payload: CreatePipelineStagePayload) {
  return createPipelineStageApi(payload);
}

export async function updatePipelineStage(payload: UpdatePipelineStagePayload) {
  return updatePipelineStageApi(payload);
}

export async function reorderPipelineStages(payload: { phase: PipelinePhase; codes: PipelineStage[] }) {
  return reorderPipelineStagesApi(payload);
}

export async function deletePipelineStage(payload: { code: PipelineStage; transfer_to: PipelineStage }) {
  return deletePipelineStageApi(payload);
}

export async function deleteQuotation(id: number) {
  return deleteQuotationApi(id);
}

export async function getCompanyDetails(id: number) {
  return getCompanyDetailsApi(id);
}

export async function createCompany(company: CompanyForm) {
  return createCompanyApi(company);
}

export async function updateCompany(payload: { id: number; company: CompanyForm }) {
  return updateCompanyApi(payload);
}

export async function deleteCompany(id: number) {
  return deleteCompanyApi(id);
}

export async function createContact(payload: {
  company_id: number;
  contact: ContactForm;
}) {
  return createContactApi(payload);
}

export async function updateContact(payload: {
  id: number;
  company_id: number;
  contact: ContactForm;
}) {
  return updateContactApi(payload);
}

export async function listPipelines(options: ListPipelinesOptions) {
  return listPipelinesApi(options);
}

export async function getPipelineBoard(options: PipelineBoardOptions) {
  return getPipelineBoardApi(options);
}

export async function listPipelineWeeks(options: PipelineWeekOptions) {
  return listPipelineWeeksApi(options);
}

export async function getPipelineDetails(id: number) {
  return getPipelineDetailsApi(id);
}

export async function markWhatsAppFirstContactSent(id: number) {
  return markWhatsAppFirstContactSentApi(id);
}

export async function createPipeline(payload: CreatePipelinePayload) {
  return createPipelineApi(payload);
}

export async function updatePipeline(payload: UpdatePipelinePayload) {
  return updatePipelineApi(payload);
}

export async function deletePipeline(id: number) {
  return deletePipelineApi(id);
}

export async function listTasks(options: ListTasksOptions = {}) {
  return listTasksApi(options);
}

export async function getTaskDetails(id: number) {
  return getTaskDetailsApi(id);
}

export async function createTask(payload: CreateTaskPayload) {
  return createTaskApi(payload);
}

export async function updateTask(payload: UpdateTaskPayload) {
  return updateTaskApi(payload);
}

export async function deleteTask(id: number) {
  return deleteTaskApi(id);
}

export async function listSubtasks(options: { task_id: number; page?: number; page_size?: number }) {
  return listSubtasksApi(options);
}

export async function createSubtask(payload: { task_id: number; name: string }) {
  return createSubtaskApi(payload);
}

export async function updateSubtask(payload: UpdateSubtaskPayload) {
  return updateSubtaskApi(payload);
}

export async function deleteSubtask(payload: { task_id: number; id: number }) {
  return deleteSubtaskApi(payload);
}

export async function getTrackingOverview(payload: TrackingPeriodPayload) {
  return getTrackingOverviewApi(payload);
}

export async function getTrackingFunnel(payload: TrackingPeriodPayload) {
  return getTrackingFunnelApi(payload);
}

export async function getTrackingSources(payload: TrackingPeriodPayload) {
  return getTrackingSourcesApi(payload);
}

export async function getTrackingAileneReferrals(payload: TrackingPeriodPayload) {
  return getTrackingAileneReferralsApi(payload);
}

export async function getWarehouseAnalytics(payload: WarehouseAnalyticsPayload) {
  return getWarehouseAnalyticsApi(payload);
}

export async function getHomeExperiment(payload: HomeExperimentPayload) {
  return getHomeExperimentApi(payload);
}

export async function listTrainers(options: ListTrainersOptions = {}) {
  return listTrainersApi(options);
}

export async function getTrainerSummary() {
  return getTrainerSummaryApi();
}

export async function getTrainerDetails(id: string) {
  return getTrainerDetailsApi(id);
}

export async function createTrainer(payload: CreateTrainerPayload) {
  return createTrainerApi(payload);
}

export async function updateTrainer(payload: UpdateTrainerPayload) {
  return updateTrainerApi(payload);
}

export async function updateScreeningStep(payload: {
  trainer_id: string;
  step: ScreeningStep;
  status: ScreeningStatus;
}) {
  return updateScreeningStepApi(payload);
}

export async function updateScreeningScore(payload: ScreeningScorePayload) {
  return updateScreeningScoreApi(payload);
}

export async function updateCertificationStep(payload: {
  trainer_id: string;
  step: CertificationStep;
  status: CertificationStatus;
}) {
  return updateCertificationStepApi(payload);
}

export async function listTrainerSpecializations() {
  return listTrainerSpecializationsApi();
}

export async function createTrainerSpecialization(name: string) {
  return createTrainerSpecializationApi(name);
}

export async function deleteTrainerSpecialization(id: number) {
  return deleteTrainerSpecializationApi(id);
}

export async function listSpecializationOptions() {
  return listSpecializationOptionsApi();
}

// Public landing page: the API's error wording is passed through, since it is written for the applicant.
export async function applyAsTrainer(payload: TrainerApplicationPayload) {
  return applyAsTrainerApi(payload);
}

export async function listNotifications(options: ListNotificationsOptions = {}) {
  return listNotificationsApi(options);
}

export async function getUnreadNotificationCount() {
  return getUnreadNotificationCountApi();
}

export async function markNotificationRead(id: number) {
  return markNotificationReadApi(id);
}

export async function markAllNotificationsRead() {
  return markAllNotificationsReadApi();
}

export async function listQuotations(options: ListQuotationsOptions = {}) {
  return listQuotationsApi(options);
}

export async function getQuotationDetails(id: number) {
  return getQuotationDetailsApi(id);
}

export async function createQuotation(payload: CreateQuotationPayload) {
  return createQuotationApi(payload);
}

export async function updateQuotation(payload: UpdateQuotationPayload) {
  return updateQuotationApi(payload);
}

export async function submitQuotation(id: number) {
  return submitQuotationApi(id);
}

export async function decideQuotation(payload: DecideQuotationPayload) {
  return decideQuotationApi(payload);
}

export async function listArticleCategories() {
  return listArticleCategoriesApi({ page: 1, page_size: 100 });
}

export async function createArticleCategory(payload: ArticleCategoryPayload) {
  return createArticleCategoryApi(payload);
}

export async function updateArticleCategory(
  payload: ArticleCategoryPayload & { id: number }
) {
  return updateArticleCategoryApi(payload);
}

export async function deleteArticleCategory(id: number) {
  return deleteArticleCategoryApi(id);
}

export async function getArticleDetails(id: number) {
  return getArticleDetailsApi(id);
}

export async function createArticle(payload: CreateArticlePayload) {
  return createArticleApi(payload);
}

export async function updateArticle(payload: UpdateArticlePayload) {
  return updateArticleApi(payload);
}

export async function deleteArticle(id: number) {
  return deleteArticleApi(id);
}

// Article picker for knowledge items: title search, every status.
export async function searchArticles(keyword: string, page: number) {
  return listArticlesApi({ keyword: keyword || undefined, page, page_size: 20 });
}

export async function createKnowledgeDivision(payload: KnowledgeDivisionPayload) {
  return createKnowledgeDivisionApi(payload);
}

export async function updateKnowledgeDivision(
  payload: KnowledgeDivisionPayload & { id: number }
) {
  return updateKnowledgeDivisionApi(payload);
}

export async function deleteKnowledgeDivision(id: number) {
  return deleteKnowledgeDivisionApi(id);
}

export async function createKnowledgeItem(payload: CreateKnowledgeItemPayload) {
  return createKnowledgeItemApi(payload);
}

export async function updateKnowledgeItem(payload: UpdateKnowledgeItemPayload) {
  return updateKnowledgeItemApi(payload);
}

export async function deleteKnowledgeItem(id: number) {
  return deleteKnowledgeItemApi(id);
}

export async function createLmsGroup(payload: {
  project_id: string;
  name: string;
}) {
  return createLmsGroupApi(payload);
}

export async function listLmsMemberMetrics(payload: { project_id: string; group_id?: number | null }) {
  return listLmsMemberMetricsApi(payload);
}

export async function listLmsProjects() {
  return listLmsProjectsApi();
}

export async function listLmsWorkflowSubmissions(options: ListLmsWorkflowSubmissionsOptions) {
  return listLmsWorkflowSubmissionsApi(options);
}

export async function getLmsWorkflowDetails(payload: { project_id: string; workflow_id: number }) {
  return getLmsWorkflowDetailsApi(payload);
}

export async function getLmsProject(projectId: string) {
  return getLmsProjectApi(projectId);
}

export async function exportLmsProject(payload: LmsProjectExportPayload) {
  return exportLmsProjectApi(payload);
}

export async function createLmsProject(payload: CreateLmsProjectPayload) {
  return createLmsProjectApi(payload);
}

export async function updateLmsProject(payload: UpdateLmsProjectPayload) {
  return updateLmsProjectApi(payload);
}

export async function deleteLmsProject(payload: { project_id: string }) {
  return deleteLmsProjectApi(payload);
}

export async function listLmsLevels() { return listLmsLevelsApi(); }
export async function listLmsChapterSessions(projectId: string) { return listLmsChapterSessionsApi(projectId); }
export async function getLmsInsightsOverview(filter: LmsInsightsFilter) { return getLmsInsightsOverviewApi(filter); }
export async function getLmsPreAssessmentInsights(filter: LmsInsightsFilter) { return getLmsPreAssessmentInsightsApi(filter); }
export async function getLmsGuidedInsights(filter: LmsInsightsFilter) { return getLmsGuidedInsightsApi(filter); }
export async function getLmsReviewInsights(filter: LmsInsightsFilter) { return getLmsReviewInsightsApi(filter); }
export async function getLmsTestInsights(filter: LmsInsightsFilter) { return getLmsTestInsightsApi(filter); }
export async function getLmsQuizInsights(filter: LmsInsightsFilter) { return getLmsQuizInsightsApi(filter); }
export async function updateLmsChapter(payload: LmsChapterPayload & { chapter_id: number }) { return updateLmsChapterApi(payload); }
export async function deleteLmsChapter(payload: LmsChapterRef) { return deleteLmsChapterApi(payload); }
export async function createLmsSchedule(payload: CreateLmsSchedulePayload) { return createLmsScheduleApi(payload); }
export async function updateLmsSchedule(payload: LmsSchedulePayload & { session_id: number }) { return updateLmsScheduleApi(payload); }
export async function deleteLmsSchedule(payload: LmsScheduleRef) { return deleteLmsScheduleApi(payload); }
export async function listLmsChapterContents(chapterId: number) { return listLmsChapterContentsApi(chapterId); }
export async function listLmsProjectContents(projectId: string, kind: LmsProjectContentKind) { return listLmsProjectContentsApi(projectId, kind); }
export async function saveLmsChapterContent(payload: LmsContentPayload, existing: LmsContentTarget | null) { return saveLmsChapterContentApi(payload, existing); }
export async function deleteLmsChapterContent(payload: { project_id: string; kind: LmsContentKind; id: string }) { return deleteLmsChapterContentApi(payload); }
export async function getLmsChapterAnalytics(payload: LmsChapterRef) { return getLmsChapterAnalyticsApi(payload); }
export async function listLmsTools() { return listLmsToolsApi(); }
export async function listLmsChapterTasks(chapterId: number) { return listLmsChapterTasksApi(chapterId); }
export async function listLmsProjectTasks(projectId: string) { return listLmsProjectTasksApi(projectId); }
export async function getLmsChapterTask(taskId: number) { return getLmsChapterTaskApi(taskId); }
export async function createLmsChapterTask(payload: LmsChapterTaskPayload & { chapter_id: number }) { return createLmsChapterTaskApi(payload); }
export async function updateLmsChapterTask(payload: LmsChapterTaskPayload & { task_id: number; chapter_id: number }) { return updateLmsChapterTaskApi(payload); }
export async function deleteLmsChapterTask(payload: { project_id: string; task_id: number }) { return deleteLmsChapterTaskApi(payload); }
export async function listAllLmsChapterTaskSubmissions(payload: { project_id: string; chapter_id: number }) { return listAllLmsChapterTaskSubmissionsApi(payload); }

export async function listLmsTaskSubmissions(payload: LmsTaskSubmissionFilters) { return listLmsTaskSubmissionsApi(payload); }
export async function reviewLmsTaskSubmission(payload: { submission_id: number; decision: "approve" | "reject"; comment: string | null }) { return reviewLmsTaskSubmissionApi(payload); }
export async function listLmsDemoDaySubmissions(payload: LmsDemoDayFilters) { return listLmsDemoDaySubmissionsApi(payload); }

export async function updateLmsGroup(payload: {
  project_id: string;
  group_id: number;
  name: string;
}) {
  return updateLmsGroupApi(payload);
}

export async function deleteLmsGroup(payload: {
  project_id: string;
  group_id: number;
}) {
  return deleteLmsGroupApi(payload);
}

export async function getLmsMember(payload: {
  project_id: string;
  access_id: string;
}) {
  return getLmsMemberApi(payload);
}

export async function inviteLmsMember(payload: InviteLmsMemberPayload) {
  return inviteLmsMemberApi(payload);
}

export async function updateLmsMember(payload: UpdateLmsMemberPayload) {
  return updateLmsMemberApi(payload);
}

export async function deleteLmsMember(payload: {
  project_id: string;
  access_id: string;
}) {
  return deleteLmsMemberApi(payload);
}

export async function listTrendingKeywords(options: ListTrendingKeywordsOptions = {}) {
  return listTrendingKeywordsApi(options);
}

export async function refreshTrendingKeywords() {
  return refreshTrendingKeywordsApi();
}

export async function listSignals(options: ListSignalsOptions = {}) {
  return listSignalsApi(options);
}

export async function generateLinkedInSignals() {
  return generateLinkedInSignalsApi();
}

export async function listOutreachLeads(options: ListOutreachLeadsOptions = {}) {
  return listOutreachLeadsApi(options);
}

export async function getOutreachLeadDetails(id: number) {
  return getOutreachLeadDetailsApi(id);
}

export async function getOutreachStats() {
  return getOutreachStatsApi();
}

export async function approveOutreachLeads(payload: { ids: number[]; with_note?: boolean | null }) {
  return approveOutreachLeadsApi(payload);
}

export async function rejectOutreachLeads(payload: { ids: number[]; reason?: string }) {
  return rejectOutreachLeadsApi(payload);
}

export async function updateSignal(payload: UpdateSignalPayload) {
  return updateSignalApi(payload);
}

export async function deleteSignal(id: number) {
  return deleteSignalApi(id);
}

// Public landing page: only a classified outcome crosses back, never the API's own wording.
export async function createInboundLead(payload: InboundLeadPayload) {
  const result = await createInboundLeadApi(payload);
  if (isSuccessStatus(result.status)) {
    return { success: true as const, status: result.status };
  }
  return {
    success: false as const,
    status: result.status,
    message: "Formulir belum terkirim. Coba lagi atau hubungi kami lewat WhatsApp.",
    duplicateCompany: result.message === "A company with this name already exists.",
    // The API's spam filter: a retry with the same text is refused again, so the form asks for corrections instead.
    randomText: result.message === "Lead fields must not contain random text.",
  };
}

export async function getRevenueOverview(payload: RevenuePeriodPayload) {
  return getRevenueOverviewApi(payload);
}

export async function getRevenueFunnel(payload: RevenuePeriodPayload) {
  return getRevenueFunnelApi(payload);
}

export async function getRevenueSources(payload: RevenuePeriodPayload) {
  return getRevenueSourcesApi(payload);
}

export async function getRevenueWeeklySources(payload: RevenuePeriodPayload) {
  return getRevenueWeeklySourcesApi(payload);
}

export async function getRevenueWeeklyTrend(payload: RevenuePeriodPayload) {
  return getRevenueWeeklyTrendApi(payload);
}

export async function getRevenuePivot(payload: RevenuePeriodPayload) {
  return getRevenuePivotApi(payload);
}

export async function getRevenueLeadFlow(payload: RevenuePeriodPayload) {
  return getRevenueLeadFlowApi(payload);
}

export async function getRevenueCampaigns(payload: RevenuePeriodPayload & { page?: number; page_size?: number }) {
  return getRevenueCampaignsApi(payload);
}

export async function getRevenueAds(payload: RevenuePeriodPayload) {
  return getRevenueAdsApi(payload);
}

export async function getRevenueAdDetail(payload: RevenuePeriodPayload & { ad_id: string }) {
  return getRevenueAdDetailApi(payload);
}

export async function getRevenueGoogleAds(payload: RevenuePeriodPayload) {
  return getRevenueGoogleAdsApi(payload);
}

export async function getRevenueGtmChannels(payload: RevenuePeriodPayload) {
  return getRevenueGtmChannelsApi(payload);
}

export async function getRevenueGtmPaid(payload: RevenuePeriodPayload) {
  return getRevenueGtmPaidApi(payload);
}

export async function getRevenueGtmMonthly(payload: RevenuePeriodPayload) {
  return getRevenueGtmMonthlyApi(payload);
}

export async function getRevenueGtmCreatives(payload: RevenuePeriodPayload) {
  return getRevenueGtmCreativesApi(payload);
}

export async function getRevenueSDR(payload: RevenuePeriodPayload) {
  return getRevenueSDRApi(payload);
}

export async function getRevenueBDR(payload: RevenuePeriodPayload) {
  return getRevenueBDRApi(payload);
}

export async function getRevenueOutcomeReasons(payload: RevenuePeriodPayload & { kind: "disqualified" | "lost" }) {
  return getRevenueOutcomeReasonsApi(payload);
}

export async function getRevenueOpenPipeline(payload: RevenueOpenPipelinePayload) {
  return getRevenueOpenPipelineApi(payload);
}

export async function getRevenueTeamTasks(payload: { team_id?: number; page?: number; page_size?: number }) {
  return getRevenueTeamTasksApi(payload);
}

export async function getRevenueDataHealth(payload: RevenuePeriodPayload) {
  return getRevenueDataHealthApi(payload);
}

export async function getRevenuePlan(payload: RevenuePeriodPayload) {
  return getRevenuePlanApi(payload);
}

export async function getRevenueCash(payload: RevenuePeriodPayload) {
  return getRevenueCashApi(payload);
}

export async function listRevenueTargets(payload: { start_month?: string; end_month?: string }) {
  return listRevenueTargetsApi(payload);
}

export async function createRevenueTarget(payload: RevenueTargetPayload) {
  return createRevenueTargetApi(payload);
}

export async function updateRevenueTarget(payload: RevenueTargetPayload) {
  return updateRevenueTargetApi(payload);
}

export async function deleteRevenueTarget(month: string) {
  return deleteRevenueTargetApi(month);
}

export async function listInvoices(options: ListInvoicesOptions = {}) {
  return listInvoicesApi(options);
}

export async function getInvoiceDetails(id: number) {
  return getInvoiceDetailsApi(id);
}

export async function getInvoiceBilling(pipelineId: number) {
  return getInvoiceBillingApi(pipelineId);
}

export async function createInvoice(payload: CreateInvoicePayload) {
  return createInvoiceApi(payload);
}

export async function updateInvoice(payload: UpdateInvoicePayload) {
  return updateInvoiceApi(payload);
}

export async function deleteInvoice(id: number) {
  return deleteInvoiceApi(id);
}

export async function submitTrilogySurvey(payload: TrilogySurveyPayload) {
  return submitTrilogySurveyApi(payload);
}

async function requestClientIp() {
  const reqHeaders = await headers();
  const forwarded = reqHeaders.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || reqHeaders.get("x-real-ip")?.trim() || undefined;
}

export async function submitPublicSurveyResponse(
  payload: Omit<PublicSubmitSurveyPayload, "client_ip">
) {
  return submitPublicSurveyResponseApi({ ...payload, client_ip: await requestClientIp() });
}

export async function createPublicSurveyVoiceUploadUrl(
  payload: Omit<PublicVoiceUploadPayload, "client_ip">
) {
  return createPublicSurveyVoiceUploadUrlApi({ ...payload, client_ip: await requestClientIp() });
}

export async function createStorageUploadUrl(payload: CreateUploadUrlPayload) {
  return createUploadUrlApi(payload);
}

export async function listSurveyCampaigns(options: {
  keyword?: string;
  status?: SurveyCampaignStatus;
  page?: number;
  page_size?: number;
} = {}) {
  return listSurveyCampaignsApi(options);
}

export async function createSurveyCampaign(payload: {
  client_name: string;
  pic_name: string;
  training_date: string;
  deadline?: string;
  expected_participants: number;
  deal_id?: number;
}) {
  return createSurveyCampaignApi(payload);
}

export async function getSurveyCampaignDetails(id: number) {
  return getSurveyCampaignDetailsApi(id);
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
}) {
  return updateSurveyCampaignApi(payload);
}

export async function listSurveyResponses(campaign_id: number) {
  return listSurveyResponsesApi(campaign_id);
}

export async function updateSurveyMediaTranscript(payload: { id: number; transcript: string }) {
  return updateSurveyMediaTranscriptApi(payload);
}

export async function retrySurveyMediaTranscription(id: number) {
  return retrySurveyMediaTranscriptionApi(id);
}

export async function generateSurveySummary(payload: {
  campaign_id: number;
  module_library?: string;
}) {
  return generateSurveySummaryApi(payload);
}

export async function updateSurveySummary(payload: {
  id: number;
  edited_client_md?: string | null;
  edited_trainer_md?: string | null;
  status?: SurveySummaryStatus;
}) {
  return updateSurveySummaryApi(payload);
}

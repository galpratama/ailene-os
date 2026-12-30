import "server-only";

import { callApi, type ApiEnvelope, type Metapaging } from "./api";
import type { ReportPeriod } from "./analytics";
import { getSessionToken } from "./session";

// Revenue engine reports live on the analytics module: `ailene-os-apis/docs/api/analytics.md`, "Revenue engine".

export type RevenuePeriodPayload = { start_date: string; end_date: string };

export type LeadGroup = "inbound_organic" | "inbound_paid" | "inbound_unknown" | "outbound_referral" | "outbound_outreach";

export type RevenueGap = { code: string; message: string };

export type CountChange = { current: number; previous: number; change: number | null };

export type RevenueOverview = {
  period: ReportPeriod;
  timezone: string;
  currency: string;
  revenue_closed: CountChange;
  closings: CountChange;
  sqls: CountChange;
  leads: CountChange;
  // Invoice payments whose paid_date falls in the period.
  cash_collected: CountChange;
  // The combined spend and value are null unless every platform's spend was read.
  paid_cost_per_sql: { spend_idr: number | null; sqls: number; value_idr: number | null; channels: string[]; platforms: RevenuePaidPlatform[] };
  monthly: { month: string; partial: boolean; leads: number; sqls: number; closings: number; revenue_closed: number }[];
  insights: { code: string; severity: string; value: number }[];
  data_gaps: RevenueGap[];
};

export type RevenuePaidPlatform = { channel: string; spend_idr: number | null; sqls: number; value_idr: number | null };

export type RevenueFunnelStep = {
  step: "lead" | "sql" | "meeting" | "quotation" | "won";
  count: number;
  previous: number;
  change: number | null;
  from_previous_rate: number | null;
};

export type RevenueFunnel = {
  period: ReportPeriod;
  steps: RevenueFunnelStep[];
  weakest_step: string | null;
  data_gaps: RevenueGap[];
};

export type RevenueSourceGroup = {
  group: LeadGroup;
  leads: number;
  sqls: number;
  sql_rate: number | null;
  meetings: number;
  won: number;
  revenue: number;
};

export type RevenueSourceChannel = Omit<RevenueSourceGroup, "group"> & {
  group: LeadGroup;
  lead_channel: string | null;
  ad_spend_idr: number | null;
  cost_per_sql_idr: number | null;
};

// Mirrors pipelines.intake_method_enum; null in the database is reported as unclassified.
export type IntakeMethod = "website_form" | "meta_form" | "manual";

export type RevenueIntake = Record<IntakeMethod | "unclassified", number>;

export type RevenueSources = {
  period: ReportPeriod;
  groups: RevenueSourceGroup[];
  channels: RevenueSourceChannel[];
  intake: RevenueIntake;
  data_gaps: RevenueGap[];
};

export type RevenueWeeklySources = {
  timezone: string;
  weeks: { week_start: string; partial: boolean; total: number; groups: Record<LeadGroup, number> }[];
};

export type RevenueWeeklyTrend = {
  period: ReportPeriod;
  timezone: string;
  weeks: {
    week_start: string;
    partial: boolean;
    leads: number;
    sqls: { total: number; groups: Record<LeadGroup, number> };
    meetings: number;
    meetings_held: number;
    quotations: number;
    won: number;
    won_value: number;
  }[];
  data_gaps: RevenueGap[];
};

// Daily facts the pivot tab rolls up by any row and column on the client.
export type RevenuePivotActivityCell = {
  date: string;
  lead_group: LeadGroup;
  lead_channel: string | null;
  sales_owner_id: string | null;
  leads: number;
  sqls: number;
  meetings: number;
  meetings_held: number;
  quotations: number;
  won: number;
  won_value: number;
};

export type RevenuePivotDealCell = {
  date: string;
  stage_code: string;
  lead_group: LeadGroup;
  sales_owner_id: string | null;
  deals: number;
  value: number;
  weighted_value: number;
};

export type RevenuePivot = {
  period: ReportPeriod;
  timezone: string;
  owners: RevenueNamedRef[];
  stages: { code: string; name: string; phase: string; sort_order: number; is_terminal: boolean }[];
  activity: RevenuePivotActivityCell[];
  deals: RevenuePivotDealCell[];
  data_gaps: RevenueGap[];
};

export type RevenueLeadFlow = {
  period: ReportPeriod;
  leads: number;
  nodes: { id: string; label: string; column: number; count: number }[];
  links: { source: string; target: string; count: number; origin: LeadGroup }[];
};

export type RevenueCampaignRow = {
  key: string;
  source: "meta_ad" | "google_ad" | "utm" | "none";
  campaign: string | null;
  campaign_id: string | null;
  lead_channel: string | null;
  leads: number;
  sqls: number;
  sql_rate: number | null;
  meetings: number;
  ad_spend_idr: number | null;
  cost_per_sql_idr: number | null;
};

export type RevenueCampaigns = {
  period: ReportPeriod;
  list: RevenueCampaignRow[];
  metapaging: Metapaging;
  data_gaps: RevenueGap[];
};

export type RevenueGoogleAdsMetrics = {
  spend_idr: number;
  impressions: number;
  clicks: number;
  ctr: number | null;
  cpc_idr: number | null;
  // Google's own conversion count, separate from OS leads.
  platform_conversions: number;
  leads: number;
  sqls: number;
  meetings: number;
  won: number;
  lead_to_sql_rate: number | null;
  cost_per_lead_idr: number | null;
  cost_per_sql_idr: number | null;
};

// A null campaign_id holds Google Ads leads whose campaign ID was not stored.
export type RevenueGoogleAdsCampaign = RevenueGoogleAdsMetrics & {
  campaign_id: string | null;
  campaign: string | null;
  status: string | null;
  campaign_type: string | null;
};

export type RevenueGoogleAds = {
  period: ReportPeriod;
  // paid_search_sessions is GA4's Paid Search channel, null when it could not be read.
  current: RevenueGoogleAdsMetrics & { active_days: number; paid_search_sessions: number | null };
  previous: RevenueGoogleAdsMetrics & { active_days: number; paid_search_sessions: number | null };
  campaigns: RevenueGoogleAdsCampaign[];
  daily: (RevenueGoogleAdsMetrics & { date: string; paid_search_sessions: number | null })[];
  data_gaps: RevenueGap[];
};

// Go-to-market reports follow the leads created in the period to the furthest stage they have reached so far.
export type GtmCohort = {
  leads: number;
  untouched: number;
  disqualified: number;
  engaged: number;
  sqls: number;
  meetings: number;
  proposals: number;
  won: number;
  decision_makers: number;
};

export type GtmChannelKey = "meta_ads" | "google_ads" | "seo" | "organic_social" | "referral" | "direct" | "outbound" | "other";
export type GtmChannelKind = "paid" | "owned" | "earned" | "outbound" | "other";
export type GtmMediaKind = "meta_form" | "meta_traffic" | "google";
export type GtmCreativeGroupKey = "poster_founder" | "poster_other" | "video" | "carousel" | "traffic";

// spend_idr is null without media cost; sessions is null for channels the website does not see.
export type GtmChannel = GtmCohort & {
  channel: GtmChannelKey;
  kind: GtmChannelKind;
  sql_rate: number | null;
  lead_share: number | null;
  sql_share: number | null;
  sessions: number | null;
  spend_idr: number | null;
  cost_per_sql_idr: number | null;
};

export type RevenueGtmChannels = {
  period: ReportPeriod;
  totals: GtmCohort & { sql_rate: number | null; spend_idr: number | null; sessions: number | null };
  channels: GtmChannel[];
  data_gaps: RevenueGap[];
};

export type GtmPaidMetrics = GtmCohort & {
  spend_idr: number | null;
  impressions: number;
  clicks: number;
  sql_rate: number | null;
  cost_per_lead_idr: number | null;
  cost_per_sql_idr: number | null;
  spend_share: number | null;
  lead_share: number | null;
  sql_share: number | null;
};

// A null campaign_id holds paid leads that no campaign could be matched to.
export type GtmCampaign = GtmPaidMetrics & {
  platform: "meta_ads" | "google_ads";
  kind: GtmMediaKind | null;
  campaign_id: string | null;
  campaign: string | null;
  active: boolean | null;
  first_date: string | null;
  last_date: string | null;
};

export type GtmCampaignWeek = {
  week_start: string;
  partial: boolean;
  spend_idr: number;
  impressions: number;
  link_clicks: number;
  meta_leads: number;
  link_ctr: number | null;
  cost_per_lead_idr: number | null;
};

export type RevenueGtmPaid = {
  period: ReportPeriod;
  totals: GtmPaidMetrics;
  kinds: (GtmPaidMetrics & { kind: GtmMediaKind })[];
  campaigns: GtmCampaign[];
  top_campaign: { campaign_id: string; campaign: string | null; weeks: GtmCampaignWeek[] } | null;
  data_gaps: RevenueGap[];
};

export type GtmMonth = {
  month: string;
  partial: boolean;
  meta_form_spend_idr: number | null;
  meta_traffic_spend_idr: number | null;
  google_spend_idr: number | null;
  spend_idr: number | null;
  leads: number;
  outbound_leads: number;
  meta_leads: number;
  google_leads: number;
  other_inbound_leads: number;
  unattributed_leads: number;
  sqls: number;
  meta_sqls: number;
  google_sqls: number;
  sql_rate: number | null;
  meetings: number;
  proposals: number;
  won: number;
  won_value: number;
  open_proposal_value: number;
  meta_cost_per_lead_idr: number | null;
  google_cost_per_lead_idr: number | null;
  spend_per_sql_idr: number | null;
};

// Averages cover whole months only and are null when no whole month qualifies.
export type GtmMonthlyAverage = { months: number; leads: number | null; sqls: number | null; spend_idr: number | null };

// Runs from 1 January of the selected end date's year, regardless of the selected start date.
export type RevenueGtmMonthly = {
  start_date: string;
  end_date: string;
  first_lead_month: string | null;
  first_ad_month: string | null;
  year_to_date: {
    leads: number;
    sqls: number;
    sql_rate: number | null;
    meetings: number;
    proposals: number;
    won: number;
    won_value: number;
    open_proposal_value: number;
    meta_form_spend_idr: number | null;
    meta_traffic_spend_idr: number | null;
    google_spend_idr: number | null;
    spend_idr: number | null;
  };
  before_ads: GtmMonthlyAverage;
  since_ads: GtmMonthlyAverage;
  months: GtmMonth[];
  data_gaps: RevenueGap[];
};

export type GtmCreativeVerdict = "winning" | "promising" | "weak" | "unread";

export type GtmCreative = {
  ad_id: string;
  ad_name: string | null;
  active: boolean;
  campaign: string | null;
  kind: GtmMediaKind;
  group: GtmCreativeGroupKey;
  format: string | null;
  headline: string | null;
  image_url: string | null;
  image_width: number | null;
  image_height: number | null;
  video_seconds: number | null;
  preview_url: string | null;
  spend_idr: number;
  impressions: number;
  link_clicks: number;
  link_ctr: number | null;
  hook_rate: number | null;
  hold_rate: number | null;
  leads: number;
  sqls: number;
  decision_makers: number;
  cost_per_lead_idr: number | null;
  running_expired_promo: boolean;
  // Written by staff in the marketing warehouse; null until someone reviews the ad.
  review: {
    reviewed_on: string | null;
    verdict: GtmCreativeVerdict | null;
    has_person: boolean | null;
    names_founder: boolean | null;
    has_client_proof: boolean | null;
    offer: string | null;
    promo_ends_on: string | null;
    note: string | null;
  } | null;
};

export type GtmCreativeGroup = {
  group: GtmCreativeGroupKey;
  ads: number;
  spend_idr: number;
  leads: number;
  sqls: number;
  cost_per_lead_idr: number | null;
  cost_per_sql_idr: number | null;
};

export type RevenueGtmCreatives = {
  period: ReportPeriod;
  groups: GtmCreativeGroup[];
  creatives: GtmCreative[];
  data_gaps: RevenueGap[];
};

export type CreativeRating = "good" | "average" | "weak" | "too_early" | "other_goal" | "no_data";
export type CreativeResult = "lead" | "landing_page_view";

export type CreativeSlide = { image_url: string | null; video_file_url: string | null };

// Covers the ad's whole delivery history; results are Meta leads on form ads and landing page views on traffic ads.
export type LibraryCreative = Omit<GtmCreative, "kind"> & {
  kind: Exclude<GtmMediaKind, "google">;
  status: string | null;
  primary_text: string | null;
  instagram_url: string | null;
  // Signed MP4 link that expires about four days after the last warehouse sync.
  video_file_url: string | null;
  // Carousel slides in order; empty for other formats.
  slides: CreativeSlide[];
  first_date: string | null;
  last_date: string | null;
  // Days with at least one impression; paused days in between are not counted.
  delivery_days: number;
  landing_page_views: number;
  meta_leads: number;
  results: number;
  cost_per_result_idr: number | null;
  cost_per_sql_idr: number | null;
  rating: CreativeRating;
};

// Medians of the ads with at least min_results results; null while too few ads qualify.
export type CreativeBenchmark = {
  kind: LibraryCreative["kind"];
  result: CreativeResult;
  min_results: number;
  ads: number;
  cost_per_result_idr: number | null;
  link_ctr: number | null;
  hook_rate: number | null;
  hold_rate: number | null;
};

export type CreativeLibrary = {
  coverage_start: string | null;
  coverage_end: string | null;
  benchmarks: CreativeBenchmark[];
  creatives: LibraryCreative[];
  data_gaps: RevenueGap[];
};

export type AdVerdict = "no_spend" | "no_leads" | "too_little_data" | "scale" | "keep" | "cut";

export type RevenueAd = {
  ad_id: string;
  ad_name: string | null;
  campaign_id: string | null;
  campaign: string | null;
  destination_kind: "instant_form" | "landing_page" | "unknown";
  spend_idr: number;
  impressions: number;
  link_clicks: number;
  link_ctr: number | null;
  hook_rate: number | null;
  hold_rate: number | null;
  platform_leads: number;
  leads: number;
  sqls: number;
  cost_per_lead_idr: number | null;
  cost_per_sql_idr: number | null;
  verdict: AdVerdict;
};

export type RevenueAds = {
  period: ReportPeriod;
  benchmark_cost_per_sql_idr: number | null;
  ads: RevenueAd[];
  data_gaps: RevenueGap[];
};

export type RevenueAdProfile = {
  ad_id: string;
  ad_name: string | null;
  campaign_id: string | null;
  campaign: string | null;
  adset: string | null;
  status: string | null;
  creative_type: string | null;
  thumbnail_url: string | null;
  headline: string | null;
  call_to_action: string | null;
  destination_url: string | null;
  destination_kind: RevenueAd["destination_kind"];
  destination_path: string | null;
  quality_ranking: string | null;
  engagement_ranking: string | null;
  conversion_ranking: string | null;
  first_date: string | null;
  last_date: string | null;
};

export type RevenueAdMetrics = {
  spend_idr: number;
  impressions: number;
  frequency: number | null;
  cpm_idr: number | null;
  link_clicks: number;
  link_ctr: number | null;
  cpc_idr: number | null;
  landing_page_views: number;
  landing_rate: number | null;
  video_views_3s: number;
  thruplays: number;
  hook_rate: number | null;
  hold_rate: number | null;
  web_sessions: number;
  web_engaged_sessions: number;
  web_engaged_rate: number | null;
  meta_leads: number;
  web_leads: number;
  cost_per_platform_lead_idr: number | null;
  leads: number;
  sqls: number;
  meetings: number;
  won: number;
  revenue: number;
  lead_to_sql_rate: number | null;
  cost_per_lead_idr: number | null;
  cost_per_sql_idr: number | null;
};

export type RevenueAdDay = RevenueAdMetrics & { date: string };

export type RevenueAdSummary = RevenueAdMetrics & { active_days: number };

export type RevenueAdPipeline = {
  pipeline_id: number;
  company_id: number;
  company_name: string;
  stage_code: string;
  stage_name: string;
  is_terminal: boolean;
  owner_name: string | null;
  created_at: string;
  qualified_at: string | null;
  meeting_booked_at: string | null;
  closed_at: string | null;
};

export type RevenueAdDetail = {
  period: ReportPeriod;
  ad: RevenueAdProfile;
  current: RevenueAdSummary;
  previous: RevenueAdSummary;
  daily: RevenueAdDay[];
  pipelines: RevenueAdPipeline[];
  data_gaps: RevenueGap[];
};

export type RevenueSDR = {
  period: ReportPeriod;
  leads: CountChange;
  sqls: CountChange;
  lead_to_sql_rate: number | null;
  previous_lead_to_sql_rate: number | null;
  disqualified: CountChange;
  untraceable: { count: number; rate: number | null };
  data_gaps: RevenueGap[];
};

export type RevenueMeetingWeek = { week_start: string; partial: boolean; booked: number; held: number };

export type RevenueBDR = {
  period: ReportPeriod;
  meetings: CountChange;
  meetings_held: CountChange;
  funnel: { stage_code: string; name: string; phase: string; count: number; previous: number; from_previous_rate: number | null }[];
  meeting_to_quotation_rate: number | null;
  meeting_to_won_rate: number | null;
  meetings_per_week: RevenueMeetingWeek[];
  data_gaps: RevenueGap[];
};

export type RevenueOpenPipelineRow = {
  pipeline_id: number;
  company: { id: number; name: string };
  stage: { code: string; name: string; phase: string };
  value: number;
  value_source: "quotation" | "estimate";
  entered_stage_at: string;
  days_in_stage: number;
  expected_close_date: string | null;
  sales_owner: { id: string; name: string };
  // The stage's win probability (0-1) and value × probability; null while the stage has none.
  probability: number | null;
  weighted_value: number | null;
  next_step: string | null;
  next_step_due: string | null;
};

export type RevenueOutcomeReasons = {
  period: ReportPeriod;
  kind: "disqualified" | "lost";
  total: number;
  unrecorded: number;
  reasons: { code: string | null; label: string; count: number; share: number | null }[];
  data_gaps: RevenueGap[];
};

export type RevenueOpenPipeline = {
  list: RevenueOpenPipelineRow[];
  metapaging: Metapaging;
  totals: { count: number; value: number; weighted_value: number };
  data_gaps: RevenueGap[];
};

export type RevenueOpenPipelinePayload = {
  phase?: "sdr" | "bdr";
  sales_owner_id?: string;
  page?: number;
  page_size?: number;
};

export type RevenueNamedRef = { id: string; name: string };

export type RevenueTeamTasks = {
  today: string;
  open: number;
  overdue: number;
  in_review: number;
  by_person: { assignee: RevenueNamedRef | null; open: number; overdue: number; in_review: number }[];
  list: {
    id: number;
    name: string;
    status: string;
    priority: string;
    start_date: string | null;
    end_date: string | null;
    overdue: boolean;
    assignee: RevenueNamedRef | null;
  }[];
  metapaging: Metapaging;
  data_gaps: RevenueGap[];
};

export type RevenueSourceHealth = {
  source: string;
  via: "warehouse" | "os_database";
  data_through: string | null;
  loaded_at: string | null;
  status: "healthy" | "lagging" | "not_connected";
};

export type RevenueDataHealth = {
  period: ReportPeriod;
  sources: RevenueSourceHealth[];
  leads: number;
  leads_without_channel: number;
  leads_without_attribution: number;
  untraceable_leads: number;
  traceable_lead_rate: number | null;
  data_gaps: RevenueGap[];
};

async function post<T>(path: string, body: unknown): Promise<ApiEnvelope<T>> {
  return callApi(`/api/v1/analytics/${path}`, { token: await getSessionToken(), body });
}

export async function getRevenueOverview(payload: RevenuePeriodPayload) {
  return post<RevenueOverview>("overview", payload);
}

export async function getRevenueFunnel(payload: RevenuePeriodPayload) {
  return post<RevenueFunnel>("funnel", payload);
}

export async function getRevenueSources(payload: RevenuePeriodPayload) {
  return post<RevenueSources>("sources", payload);
}

export async function getRevenueWeeklySources(payload: RevenuePeriodPayload) {
  return post<RevenueWeeklySources>("sources/weekly", payload);
}

export async function getRevenueWeeklyTrend(payload: RevenuePeriodPayload) {
  return post<RevenueWeeklyTrend>("weekly-trend", payload);
}

export async function getRevenuePivot(payload: RevenuePeriodPayload) {
  return post<RevenuePivot>("pivot", payload);
}

export async function getRevenueLeadFlow(payload: RevenuePeriodPayload) {
  return post<RevenueLeadFlow>("lead-flow", payload);
}

export async function getRevenueCampaigns(payload: RevenuePeriodPayload & { page?: number; page_size?: number }) {
  return post<RevenueCampaigns>("campaigns", payload);
}

export async function getRevenueAds(payload: RevenuePeriodPayload) {
  return post<RevenueAds>("ads", payload);
}

export async function getRevenueAdDetail(payload: RevenuePeriodPayload & { ad_id: string }) {
  return post<RevenueAdDetail>("ads/detail", payload);
}

export async function getRevenueGoogleAds(payload: RevenuePeriodPayload) {
  return post<RevenueGoogleAds>("google-ads", payload);
}

export async function getRevenueGtmChannels(payload: RevenuePeriodPayload) {
  return post<RevenueGtmChannels>("gtm/channels", payload);
}

export async function getRevenueGtmPaid(payload: RevenuePeriodPayload) {
  return post<RevenueGtmPaid>("gtm/paid", payload);
}

export async function getRevenueGtmMonthly(payload: RevenuePeriodPayload) {
  return post<RevenueGtmMonthly>("gtm/monthly", payload);
}

export async function getRevenueGtmCreatives(payload: RevenuePeriodPayload) {
  return post<RevenueGtmCreatives>("gtm/creatives", payload);
}

export async function getCreativeLibrary() {
  return post<CreativeLibrary>("creatives", {});
}

export async function getRevenueSDR(payload: RevenuePeriodPayload) {
  return post<RevenueSDR>("sdr", payload);
}

export async function getRevenueBDR(payload: RevenuePeriodPayload) {
  return post<RevenueBDR>("bdr", payload);
}

export async function getRevenueOutcomeReasons(payload: RevenuePeriodPayload & { kind: "disqualified" | "lost" }) {
  return post<RevenueOutcomeReasons>("outcome-reasons", payload);
}

export async function getRevenueOpenPipeline(payload: RevenueOpenPipelinePayload) {
  return post<RevenueOpenPipeline>("open-pipeline", payload);
}

export async function getRevenueTeamTasks(payload: { team_id?: number; page?: number; page_size?: number }) {
  return post<RevenueTeamTasks>("team-tasks", payload);
}

export async function getRevenueDataHealth(payload: RevenuePeriodPayload) {
  return post<RevenueDataHealth>("data-health", payload);
}

export type RevenuePlanFigures = { leads: number; sqls: number; closings: number; revenue: number };

// Actual ÷ target per figure; a figure is null when its target is 0.
export type RevenuePlanAttainment = { leads: number | null; sqls: number | null; closings: number | null; revenue: number | null };

export type RevenuePlanMonth = {
  month: string;
  partial: boolean;
  actual: RevenuePlanFigures;
  target: RevenuePlanFigures | null;
  attainment: RevenuePlanAttainment | null;
};

export type RevenuePlan = {
  period: ReportPeriod;
  months: RevenuePlanMonth[];
  // targeted_actual, target, and attainment cover only months that have a target.
  totals: {
    actual: RevenuePlanFigures;
    targeted_actual: RevenuePlanFigures;
    target: RevenuePlanFigures | null;
    attainment: RevenuePlanAttainment | null;
    months_with_target: number;
  };
  data_gaps: RevenueGap[];
};

export type RevenueCashFigure = { amount: number; count: number };

export type RevenueOpenInvoice = {
  id: number;
  number: string;
  term: number;
  pipeline_id: number;
  company_id: number;
  company_name: string;
  amount: number;
  outstanding: number;
  invoice_date: string;
  due_date: string | null;
  days_open: number;
  overdue: boolean;
};

// The three receivable figures are snapshots as of `today`; invoiced, cash_collected, and monthly follow the period.
export type RevenueCash = {
  period: ReportPeriod;
  today: string;
  closed_not_invoiced: RevenueCashFigure;
  invoiced_not_paid: RevenueCashFigure;
  open_over_30_days: RevenueCashFigure;
  invoiced: CountChange;
  cash_collected: CountChange;
  monthly: { month: string; partial: boolean; invoiced: number; collected: number }[];
  open_invoices: RevenueOpenInvoice[];
  data_gaps: RevenueGap[];
};

// month is YYYY-MM; updated_at is null right after a create.
export type RevenueTarget = {
  month: string;
  leads: number;
  sqls: number;
  closings: number;
  revenue: number;
  updated_at: string | null;
};

export type RevenueTargetPayload = Omit<RevenueTarget, "updated_at">;

export async function getRevenuePlan(payload: RevenuePeriodPayload) {
  return post<RevenuePlan>("plan", payload);
}

export async function getRevenueCash(payload: RevenuePeriodPayload) {
  return post<RevenueCash>("cash", payload);
}

export async function listRevenueTargets(payload: { start_month?: string; end_month?: string }) {
  return post<{ list: RevenueTarget[] }>("revenue-targets", payload);
}

export async function createRevenueTarget(payload: RevenueTargetPayload) {
  return post<RevenueTarget>("revenue-targets/create", payload);
}

export async function updateRevenueTarget(payload: RevenueTargetPayload) {
  return post<RevenueTarget>("revenue-targets/update", payload);
}

export async function deleteRevenueTarget(month: string) {
  return post<null>("revenue-targets/delete", { month });
}

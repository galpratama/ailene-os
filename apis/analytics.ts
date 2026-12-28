import "server-only";

import { callApi, type ApiEnvelope } from "./api";
import { getSessionToken } from "./session";

export type ReportPeriod = {
  start_date: string;
  end_date: string;
  previous_start_date: string;
  previous_end_date: string;
  days: number;
};

export type AnalyticsPeriodPayload = { start_date: string; end_date: string };

// --- Product sites (GA4 "Tracking") ---

export type TrackingWebsiteId =
  | "jagohermes.com"
  | "kelasclaude.com"
  | "belajarvibecoding.com"
  | "belajarkoding.com";

export type TrackingPeriodPayload = AnalyticsPeriodPayload & {
  website?: TrackingWebsiteId;
};

type TrackingMetrics = {
  users: number;
  sessions: number;
  page_views: number;
  purchases: number;
  revenue: number;
};

export type TrackingOverview = {
  property_id: string;
  period: ReportPeriod;
  metadata: { timezone: string; currency: string; generated_at: string };
  summary: {
    current: TrackingMetrics;
    previous: TrackingMetrics;
    changes: { [K in keyof TrackingMetrics]: number | null };
  };
  daily: { date: string; sessions: number; users: number; revenue: number }[];
};

export type TrackingFunnel = {
  period: ReportPeriod;
  funnel: {
    event: string;
    label: string;
    count: number;
    users: number;
    from_previous_rate: number | null;
    from_entry_rate: number | null;
  }[];
};

export type TrackingSources = {
  period: ReportPeriod;
  websites: (TrackingMetrics & {
    id: string;
    label: string;
    session_to_purchase_rate: number | null;
  })[];
  channels: {
    channel: string;
    source_medium: string;
    sessions: number;
    users: number;
    purchases: number;
    revenue: number;
  }[];
};

type TrackingTraffic = {
  sessions: number;
  users: number;
  purchases: number;
  revenue: number;
};

// Product-site sessions whose GA4 sessionSource is ailene.id; referrer-less visits land in (direct) and are absent.
export type TrackingAileneReferrals = TrackingOverview & {
  websites: TrackingSources["websites"];
  landing_pages: (TrackingTraffic & {
    website: TrackingWebsiteId;
    landing_page: string;
  })[];
  sources: (TrackingTraffic & {
    source: string;
    medium: string;
    campaign: string;
    content: string;
  })[];
};

async function post<T>(path: string, body: unknown): Promise<ApiEnvelope<T>> {
  return callApi(`/api/v1/analytics/${path}`, { token: await getSessionToken(), body });
}

export async function getTrackingOverview(payload: TrackingPeriodPayload) {
  return post<TrackingOverview>("tracking/overview", payload);
}

export async function getTrackingFunnel(payload: TrackingPeriodPayload) {
  return post<TrackingFunnel>("tracking/funnel", payload);
}

export async function getTrackingSources(payload: TrackingPeriodPayload) {
  return post<TrackingSources>("tracking/sources", payload);
}

export async function getTrackingAileneReferrals(payload: TrackingPeriodPayload) {
  return post<TrackingAileneReferrals>("tracking/ailene-referrals", payload);
}

export type WarehouseFunnelStep = {
  lane: "paid" | "web" | "outcome";
  key: string;
  label: string;
  value: number;
  from_previous_rate: number | null;
};

export type WarehouseFunnel = { period: ReportPeriod; funnel: WarehouseFunnelStep[] };

export async function getWarehouseFunnel(payload: AnalyticsPeriodPayload) {
  return post<WarehouseFunnel>("warehouse/dashboard", payload);
}

// --- Biz home A/B test (warehouse GA4 home_variant report) ---

export type HomeVariantKey = "a" | "b";

export type HomeExperimentPayload = AnalyticsPeriodPayload & {
  channel?: string;
  device?: string;
};

export type HomeExperimentVariant = {
  variant: HomeVariantKey;
  sessions: number;
  users: number;
  new_users: number;
  page_views: number;
  engaged_sessions: number;
  engagement_seconds: number;
  lead_events: number;
  lead_sessions: number;
  pages_per_session: number | null;
  engagement_rate: number | null;
  avg_engagement_seconds: number | null;
  conversion_rate: number | null;
};

export type HomeExperimentTest = {
  metric: "conversion_rate" | "engagement_rate";
  z: number | null;
  p_value: number | null;
  confidence: number | null;
  sample_reached: boolean;
  significant: boolean;
  leader: HomeVariantKey | null;
};

export type HomeExperimentDay = {
  date: string;
  variant: HomeVariantKey;
  sessions: number;
  page_views: number;
  engaged_sessions: number;
  engagement_seconds: number;
  lead_sessions: number;
};

export type HomeExperimentSegment = {
  dimension: "channel" | "device";
  segment: string;
  variant: HomeVariantKey;
  sessions: number;
  engaged_sessions: number;
  lead_sessions: number;
};

export type HomeExperiment = {
  experiment_id: string;
  period: ReportPeriod;
  timezone: string;
  generated_at: string;
  first_date: string | null;
  last_date: string | null;
  as_of: string | null;
  filters: { channels: string[]; devices: string[] };
  variants: [HomeExperimentVariant, HomeExperimentVariant];
  lift: {
    sessions: number | null;
    page_views: number | null;
    pages_per_session: number | null;
    engagement_rate: number | null;
    avg_engagement_seconds: number | null;
    conversion_rate: number | null;
  };
  tests: HomeExperimentTest[];
  daily: HomeExperimentDay[];
  segments: HomeExperimentSegment[];
};

export async function getHomeExperiment(payload: HomeExperimentPayload) {
  return post<HomeExperiment>("warehouse/home-experiment", payload);
}

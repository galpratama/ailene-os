import "server-only";

import { callApi, type ApiEnvelope, type ApiList } from "./api";
import { lmsBaseUrl } from "./lms";
import { getSessionToken } from "./session";

export type LmsDemoDaySubmission = {
  id: number;
  video_url: string;
  ppt_url: string;
  outcome_url: string;
  outcome_file_url: string | null;
  green_data_only: boolean;
  submitted_at: string;
  updated_at: string;
  learner: {
    access_id: string;
    full_name: string;
    avatar: string | null;
    group: { id: number; name: string; is_testing: boolean };
  };
};

export type LmsDemoDayFilters = { project_id: string; group_id?: number; keyword?: string; page?: number; page_size?: number };

export async function listLmsDemoDaySubmissions(payload: LmsDemoDayFilters): Promise<ApiEnvelope<ApiList<LmsDemoDaySubmission>>> {
  return callApi("/api/v2/demo-day/submissions", { baseUrl: lmsBaseUrl(), token: await getSessionToken(), body: payload });
}

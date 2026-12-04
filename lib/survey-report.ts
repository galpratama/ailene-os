import type { SurveyCampaign, SurveyResponseItem, SurveySummary } from "@/apis/pre-training-survey";

export type SurveyReportAudience = "client" | "trainer";
export type SurveyReportCount = { label: string; count: number };

function countValues(values: string[][]): SurveyReportCount[] {
  const counts = new Map<string, number>();
  values.forEach((items) => new Set(items.map((value) => value.trim()).filter(Boolean)).forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1)));
  return Array.from(counts, ([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "id"));
}

function anonymize(text: string, responses: SurveyResponseItem[]) {
  let result = text;
  const names = [...new Set(responses.map((response) => response.name.trim()).filter(Boolean))].sort((a, b) => b.length - a.length);
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "giu"), "peserta");
  }
  for (const media of responses.flatMap((response) => response.media)) {
    if (media.audio_url) result = result.split(media.audio_url).join("[rekaman peserta]");
  }
  return result;
}

export function buildSurveyReport(campaign: SurveyCampaign, responses: SurveyResponseItem[], audience: SurveyReportAudience, summary: SurveySummary | null, exportedAt = new Date().toISOString()) {
  const total = responses.length;
  const media = responses.flatMap((response) => response.media.filter((item) => !item.deleted_at));
  const confidence = responses.map((response) => response.answers.C6).filter((value) => Number.isFinite(value) && value >= 1 && value <= 5);
  const markdown = summary ? audience === "client" ? summary.edited_client_md ?? summary.client_md : summary.edited_trainer_md ?? summary.trainer_md : "";
  return {
    campaign: { id: campaign.id, clientName: campaign.client_name, picName: campaign.pic_name, trainingDate: campaign.training_date, deadline: campaign.deadline, status: campaign.status, expectedParticipants: campaign.expected_participants },
    audience, exportedAt, total,
    participation: campaign.expected_participants > 0 ? total / campaign.expected_participants * 100 : null,
    averageConfidence: confidence.length ? confidence.reduce((sum, value) => sum + value, 0) / confidence.length : null,
    overconfident: responses.filter((response) => response.overconfident).length,
    levels: ["L0", "L1", "L2", "L3"].map((label) => ({ label, count: responses.filter((response) => response.level_label === label).length })),
    unclassified: responses.filter((response) => !["L0", "L1", "L2", "L3"].includes(response.level_label)).length,
    divisions: countValues(responses.map((response) => [response.division || "Belum diisi"])),
    jobLevels: countValues(responses.map((response) => [response.job_level || "Belum diisi"])),
    frequency: countValues(responses.map((response) => [response.answers.C1 || "Belum diisi"])),
    tools: countValues(responses.map((response) => response.answers.C2 ?? [])),
    useCases: countValues(responses.map((response) => response.answers.C3 ?? [])),
    officialTools: countValues(responses.map((response) => [response.answers.D4 || "Belum diisi"])),
    concerns: countValues(responses.map((response) => response.answers.D5 ?? [])),
    manualTools: countValues(responses.map((response) => (response.answers.B1 ?? []).flatMap((task) => task.tools ?? []))),
    manualDurations: countValues(responses.map((response) => (response.answers.B1 ?? []).map((task) => task.duration))),
    audio: { total: media.length, completed: media.filter((item) => item.transcript_status === "completed").length, remaining: media.filter((item) => item.transcript_status !== "completed").length },
    summary: summary ? { version: summary.version, status: summary.status, updatedAt: summary.updated_at, markdown: audience === "client" ? anonymize(markdown, responses) : markdown } : null,
    // No raw answers, names, profile links or audio URLs enter the client document.
    participants: audience === "trainer" ? responses : [],
  };
}

export type SurveyReport = ReturnType<typeof buildSurveyReport>;

export function surveyReportFilename(clientName: string, audience: SurveyReportAudience) {
  const slug = clientName.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100) || "campaign";
  return `pre-training-survey-${slug}-${audience}.pdf`;
}

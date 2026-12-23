import assert from "node:assert/strict";
import test from "node:test";
import type { SurveyCampaign, SurveyResponseItem, SurveySummary } from "@/apis/pre-training-survey";
import { createEmptyAnswers } from "@/lib/pre-training-survey";
import { buildSurveyReport, surveyReportFilename } from "@/lib/survey-report";

const campaign = { id: 1, client_name: "PT Contoh", pic_name: "PIC", expected_participants: 4, training_date: "2026-12-18", deadline: "2026-12-15", status: "open" } as SurveyCampaign;
const responses = [
  { id: 1, name: "Rina Pratama", participant_code: "P01", division: "Finance", job_level: "Staff", level_label: "L1", level_score: 1, overconfident: true, answers: { ...createEmptyAnswers(), C6: 4, C2: ["ChatGPT", "ChatGPT"], B1: [{ name: "Rekap", frequency: "Harian", duration: "15-60 menit", tools: ["Excel", "Excel"] }] }, media: [{ id: 1, question_id: "B2", audio_url: "https://storage.example/private-voice", transcript: "private answer", transcript_status: "completed", deleted_at: null }, { id: 2, deleted_at: "2026-12-01" }] },
  { id: 2, name: "Budi Santoso", participant_code: "P02", division: "Operations", job_level: "Manager", level_label: "L2", level_score: 2, overconfident: false, answers: { ...createEmptyAnswers(), C6: 2, C2: ["ChatGPT"] }, media: [] },
] as SurveyResponseItem[];
const summary = { version: 2, status: "draft", updated_at: "2026-12-04", client_md: "Rina Pratama dan Budi Santoso mengikuti survey.", edited_client_md: "Rina Pratama meminta latihan.", trainer_md: "Rina Pratama / private brief" } as SurveySummary;

test("client report aggregates once per participant and excludes raw identities, answers and audio URLs", () => {
  const result = buildSurveyReport(campaign, responses, "client", summary, "2026-12-04");
  assert.equal(result.participation, 50);
  assert.equal(result.averageConfidence, 3);
  assert.equal(result.overconfident, 1);
  assert.equal(result.tools[0].count, 2);
  assert.equal(result.manualTools[0].count, 1);
  assert.deepEqual(result.audio, { total: 1, completed: 1, remaining: 0 });
  const serialized = JSON.stringify(result);
  for (const privateValue of ["Rina Pratama", "Budi Santoso", "private answer", "https://storage.example/private-voice"]) assert.ok(!serialized.includes(privateValue));
  assert.equal(result.summary?.markdown, "peserta meminta latihan.");
  const withAudio = buildSurveyReport(campaign, responses, "client", { ...summary, edited_client_md: "Rujukan audio: https://storage.example/private-voice" });
  assert.ok(!JSON.stringify(withAudio).includes("https://storage.example/private-voice"));
});

test("trainer report includes source answers and recordings; empty reports have no invented averages", () => {
  const internal = buildSurveyReport(campaign, responses, "trainer", summary);
  assert.equal(internal.participants.length, 2);
  assert.equal(internal.summary?.markdown, summary.trainer_md);
  const empty = buildSurveyReport({ ...campaign, expected_participants: 0 }, [], "client", null);
  assert.equal(empty.participation, null);
  assert.equal(empty.averageConfidence, null);
  assert.equal(empty.summary, null);
  assert.equal(surveyReportFilename("PT Contoh / Jakarta", "client"), "pre-training-survey-pt-contoh-jakarta-client.pdf");
});

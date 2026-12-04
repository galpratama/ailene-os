import assert from "node:assert/strict";
import test from "node:test";
import { createSurveyVoiceUploader, type RecordedVoiceNote } from "./survey-voice-upload";

function note(mimeType = "audio/webm;codecs=opus"): RecordedVoiceNote { return { questionId: "B2", mimeType, durationSec: 12, previewUrl: "blob:preview", blob: new Blob(["voice-bytes"], { type: mimeType }) }; }

test("stores a recording once across parallel submissions and retries, without leaking the campaign token", async () => {
  const paths: string[] = [];
  const upload = createSurveyVoiceUploader(async () => ({ upload: async (path, _blob, options) => { paths.push(path); assert.equal(options.upsert, false); assert.equal(options.contentType, "audio/webm"); return { error: null }; }, download: async () => ({ data: null, error: null }), publicUrl: (path) => `https://storage.example/${path}` }));
  const voice = note();
  const [first, second] = await Promise.all([upload("campaign-secret-token", voice), upload("campaign-secret-token", voice)]);
  assert.deepEqual(first, second);
  assert.deepEqual(await upload("campaign-secret-token", voice), first);
  assert.equal(paths.length, 1);
  assert.ok(!paths[0].includes("campaign-secret-token"));
  assert.equal(first.mime_type, "audio/webm");
  assert.equal(first.duration_sec, 12);
});

test("a lost upload acknowledgement can be retried at the same path and verified by content", async () => {
  const voice = note("audio/mp4");
  const paths: string[] = [];
  const upload = createSurveyVoiceUploader(async () => ({ upload: async (path) => { paths.push(path); return { error: paths.length === 1 ? { message: "network failed", statusCode: "500" } : { message: "exists", statusCode: "409" } }; }, download: async () => ({ data: voice.blob, error: null }), publicUrl: (path) => `https://storage.example/${path}` }));
  await assert.rejects(upload("token", voice), /network failed/);
  const stored = await upload("token", voice);
  assert.equal(paths[0], paths[1]);
  assert.match(stored.audio_url, /\.m4a$/);
  assert.equal(stored.mime_type, "audio/mp4");
});

test("invalid or mismatched recordings never become a storage success", async () => {
  let calls = 0;
  const upload = createSurveyVoiceUploader(async () => ({ upload: async () => { calls++; return { error: { statusCode: "409", message: "exists" } }; }, download: async () => ({ data: new Blob(["different"]), error: null }), publicUrl: () => "not-used" }));
  await assert.rejects(upload("token", { ...note(), blob: new Blob([]) }), /Rekaman tidak valid/);
  await assert.rejects(upload("token", { ...note(), durationSec: 121 }), /Rekaman tidak valid/);
  await assert.rejects(upload("token", note("image/png")), /Rekaman tidak valid/);
  assert.equal(calls, 0);
  await assert.rejects(upload("token", note()), /belum dapat diverifikasi/);
});

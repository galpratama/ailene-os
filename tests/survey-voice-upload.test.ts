import assert from "node:assert/strict";
import test from "node:test";
import { createSurveyVoiceUploader, type RecordedVoiceNote } from "@/lib/survey-voice-upload";

function note(mimeType = "audio/webm;codecs=opus"): RecordedVoiceNote { return { questionId: "B2", mimeType, durationSec: 12, previewUrl: "blob:preview", blob: new Blob(["voice-bytes"], { type: mimeType }) }; }

type Request = { token: string; question_id: string; object_id: string; content_type: string; size: number };
function storage(put: (url: string) => Promise<string>, requests: Request[] = []) {
  return async () => ({
    createTarget: async (request: Request) => { requests.push(request); const key = `ailene/pre-training-survey/x/${request.question_id}-${request.object_id}.${request.content_type === "audio/mp4" ? "m4a" : "webm"}`; return { upload_url: `https://r2.example/${key}?sig`, public_url: `https://cdn.sevenpreneur.com/${key}`, content_type: request.content_type, expires_at: "" }; },
    put: async (target: { upload_url: string; public_url: string }) => { await put(target.upload_url); return target.public_url; },
  });
}

test("stores a recording once across parallel submissions and retries", async () => {
  const puts: string[] = [];
  const requests: Request[] = [];
  const upload = createSurveyVoiceUploader(storage(async (url) => { puts.push(url); return url; }, requests));
  const voice = note();
  const [first, second] = await Promise.all([upload("campaign-secret-token", voice), upload("campaign-secret-token", voice)]);
  assert.deepEqual(first, second);
  assert.deepEqual(await upload("campaign-secret-token", voice), first);
  assert.equal(puts.length, 1);
  assert.equal(requests[0].content_type, "audio/webm");
  assert.equal(requests[0].size, voice.blob.size);
  assert.ok(!first.audio_url.includes("campaign-secret-token"));
  assert.match(first.audio_url, /^https:\/\/cdn\.sevenpreneur\.com\/ailene\//);
  assert.equal(first.mime_type, "audio/webm");
  assert.equal(first.duration_sec, 12);
});

test("a failed PUT is retried with the same object id", async () => {
  const voice = note("audio/mp4");
  const requests: Request[] = [];
  let calls = 0;
  const upload = createSurveyVoiceUploader(storage(async (url) => { calls++; if (calls === 1) throw new Error("network failed"); return url; }, requests));
  await assert.rejects(upload("token", voice), /Gagal menyimpan rekaman B2: network failed/);
  const stored = await upload("token", voice);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].object_id, requests[1].object_id);
  assert.match(stored.audio_url, /\.m4a$/);
  assert.equal(stored.mime_type, "audio/mp4");
});

test("invalid recordings never reach storage", async () => {
  let calls = 0;
  const upload = createSurveyVoiceUploader(async () => { calls++; return storage(async (url) => url)(); });
  await assert.rejects(upload("token", { ...note(), blob: new Blob([]) }), /Rekaman tidak valid/);
  await assert.rejects(upload("token", { ...note(), durationSec: 121 }), /Rekaman tidak valid/);
  await assert.rejects(upload("token", note("image/png")), /Rekaman tidak valid/);
  await assert.rejects(upload(" ", note()), /Rekaman tidak valid/);
  assert.equal(calls, 0);
});

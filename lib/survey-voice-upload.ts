import { MAX_VOICE_DURATION_SEC, VOICE_QUESTION_IDS, type VoiceQuestionId } from "@/lib/pre-training-survey";
import type { UploadTarget } from "@/lib/storage-upload";

export type RecordedVoiceNote = { questionId: VoiceQuestionId; blob: Blob; mimeType: string; durationSec: number; previewUrl: string };
export type UploadedSurveyVoice = { audio_url: string; mime_type: string; duration_sec: number };
type VoiceUploadRequest = { token: string; question_id: VoiceQuestionId; object_id: string; content_type: string; size: number };
type AudioStorage = {
  // Asks the API for a presigned R2 PUT; the server derives the key from the token, question and object id.
  createTarget: (request: VoiceUploadRequest) => Promise<UploadTarget>;
  put: (target: UploadTarget, blob: Blob) => Promise<string>;
};
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;
const FORMATS: Record<string, string> = { "audio/webm": "webm", "audio/mp4": "m4a", "audio/m4a": "m4a", "audio/x-m4a": "m4a", "audio/ogg": "ogg" };

// Reuse one object ID across retries so R2 overwrites the same key instead of storing copies.
export function createSurveyVoiceUploader(storageFactory: () => Promise<AudioStorage>) {
  const notes = new WeakMap<Blob, Map<string, { id: string; pending?: Promise<UploadedSurveyVoice> }>>();
  return function upload(token: string, note: RecordedVoiceNote): Promise<UploadedSurveyVoice> {
    const mime = note.mimeType.toLowerCase().split(";")[0].trim();
    const contentType = mime === "audio/m4a" || mime === "audio/x-m4a" ? "audio/mp4" : mime;
    if (!token.trim() || !VOICE_QUESTION_IDS.includes(note.questionId) || !FORMATS[mime] || note.blob.size === 0 || note.blob.size > MAX_AUDIO_BYTES || !Number.isFinite(note.durationSec) || note.durationSec <= 0 || note.durationSec > MAX_VOICE_DURATION_SEC) {
      return Promise.reject(new Error("Rekaman tidak valid. Gunakan audio maksimal 2 menit dan 20 MB, lalu coba lagi."));
    }
    let campaigns = notes.get(note.blob);
    if (!campaigns) { campaigns = new Map(); notes.set(note.blob, campaigns); }
    const key = `${token}:${note.questionId}`;
    let entry = campaigns.get(key);
    if (!entry) { entry = { id: crypto.randomUUID() }; campaigns.set(key, entry); }
    if (entry.pending) return entry.pending;
    const objectId = entry.id;
    const pending = (async () => {
      const storage = await storageFactory();
      const target = await storage.createTarget({ token, question_id: note.questionId, object_id: objectId, content_type: contentType, size: note.blob.size });
      try {
        await storage.put(target, note.blob);
      } catch (error) {
        throw new Error(`Gagal menyimpan rekaman ${note.questionId}: ${error instanceof Error ? error.message : String(error)}`);
      }
      return { audio_url: target.public_url, mime_type: contentType, duration_sec: Math.round(note.durationSec) || 1 };
    })();
    entry.pending = pending;
    pending.catch(() => { if (entry?.pending === pending) entry.pending = undefined; });
    return pending;
  };
}

export const uploadSurveyVoiceNote = createSurveyVoiceUploader(async () => {
  const [{ createPublicSurveyVoiceUploadUrl }, { requireApiData }, { putToStorage }] = await Promise.all([import("@/lib/actions"), import("@/lib/api-result"), import("@/lib/storage-upload")]);
  return { createTarget: async (request) => requireApiData(await createPublicSurveyVoiceUploadUrl(request)), put: putToStorage };
});

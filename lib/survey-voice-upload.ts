import { MAX_VOICE_DURATION_SEC, VOICE_QUESTION_IDS, type VoiceQuestionId } from "@/lib/pre-training-survey";

export type RecordedVoiceNote = { questionId: VoiceQuestionId; blob: Blob; mimeType: string; durationSec: number; previewUrl: string };
export type UploadedSurveyVoice = { audio_url: string; mime_type: string; duration_sec: number };
type StorageError = { message: string; statusCode?: string | number };
type AudioStorage = {
  upload: (path: string, blob: Blob, options: { contentType: string; cacheControl: string; upsert: boolean }) => Promise<{ error: StorageError | null }>;
  download: (path: string) => Promise<{ data: Blob | null; error: StorageError | null }>;
  publicUrl: (path: string) => string;
};
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;
const FORMATS: Record<string, string> = { "audio/webm": "webm", "audio/mp4": "m4a", "audio/m4a": "m4a", "audio/x-m4a": "m4a", "audio/ogg": "ogg" };

async function sha256(value: ArrayBuffer) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", value)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Keep the same object identity across retries; a failed response must not upload
// four new copies of recordings that were already stored successfully.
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
      const digest = await sha256(new TextEncoder().encode(token).buffer);
      const path = `pre-training-survey/${digest.slice(0, 24)}/${note.questionId}-${objectId}.${FORMATS[mime]}`;
      const storage = await storageFactory();
      const { error } = await storage.upload(path, note.blob, { contentType, cacheControl: "3600", upsert: false });
      if (error) {
        if (String(error.statusCode) !== "409") throw new Error(`Gagal menyimpan rekaman ${note.questionId}: ${error.message}`);
        // The upload may have committed before the network response was lost.
        const existing = await storage.download(path);
        if (existing.error || !existing.data || existing.data.size !== note.blob.size || await sha256(await existing.data.arrayBuffer()) !== await sha256(await note.blob.arrayBuffer())) {
          throw new Error("Rekaman di storage belum dapat diverifikasi. Coba kirim lagi.");
        }
      }
      return { audio_url: storage.publicUrl(path), mime_type: contentType, duration_sec: Math.round(note.durationSec) || 1 };
    })();
    entry.pending = pending;
    pending.catch(() => { if (entry?.pending === pending) entry.pending = undefined; });
    return pending;
  };
}

export const uploadSurveyVoiceNote = createSurveyVoiceUploader(async () => {
  const { getSupabase, SUPABASE_BUCKET } = await import("@/lib/supabase");
  const bucket = getSupabase().storage.from(SUPABASE_BUCKET);
  return { upload: (path, blob, options) => bucket.upload(path, blob, options), download: (path) => bucket.download(path), publicUrl: (path) => bucket.getPublicUrl(path).data.publicUrl };
});

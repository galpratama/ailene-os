"use client";

import AppButton from "@/components/buttons/AppButton";
import { MAX_VOICE_DURATION_SEC, type VoiceQuestionId } from "@/lib/pre-training-survey";
import { SUPABASE_BUCKET, getSupabase } from "@/lib/supabase";
import { Mic, RotateCcw, Square, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type RecordedVoiceNote = {
  questionId: VoiceQuestionId;
  blob: Blob;
  mimeType: string;
  durationSec: number;
  previewUrl: string;
};

// Detects the best format supported by iPhone Safari (audio/mp4) and Android Chrome (audio/webm).
function pickSupportedAudioMime(): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "", ext: "webm" };
  }
  const candidates = [
    { mimeType: "audio/webm;codecs=opus", ext: "webm" },
    { mimeType: "audio/webm", ext: "webm" },
    { mimeType: "audio/mp4;codecs=mp4a.40.2", ext: "m4a" },
    { mimeType: "audio/mp4", ext: "m4a" },
    { mimeType: "audio/ogg;codecs=opus", ext: "ogg" },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: "", ext: "webm" };
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export async function uploadSurveyVoiceNote(
  token: string,
  note: RecordedVoiceNote
): Promise<{ audio_url: string; mime_type: string; duration_sec: number }> {
  const supabase = getSupabase();
  const isMp4 = note.mimeType.includes("mp4") || note.mimeType.includes("m4a");
  const ext = isMp4 ? "m4a" : note.mimeType.includes("ogg") ? "ogg" : "webm";
  const contentType = note.mimeType.split(";")[0] || (isMp4 ? "audio/mp4" : "audio/webm");
  const prefix = token.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, "");
  const fileId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `pre-training-survey/${prefix}/${note.questionId}-${fileId}.${ext}`;

  const { error } = await supabase.storage.from(SUPABASE_BUCKET).upload(path, note.blob, {
    contentType,
    cacheControl: "3600",
    upsert: false,
  });
  if (error) {
    throw new Error(`Gagal mengunggah voice note ${note.questionId}: ${error.message}`);
  }
  const publicUrl = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path).data.publicUrl;
  return {
    audio_url: publicUrl,
    mime_type: contentType,
    duration_sec: Math.min(Math.max(1, Math.round(note.durationSec)), MAX_VOICE_DURATION_SEC),
  };
}

export default function SurveyVoiceRecorderBIZ({
  questionId,
  value,
  disabled = false,
  onChange,
}: {
  questionId: VoiceQuestionId;
  value?: RecordedVoiceNote;
  disabled?: boolean;
  onChange: (note: RecordedVoiceNote | undefined) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    // Check browser recording capability after mount so SSR and client match cleanly.
    const ok =
      typeof navigator !== "undefined" &&
      !!navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== "undefined";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(ok);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function stopTracks() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  async function startRecording() {
    setError(null);
    if (!supported) {
      setError("Browser ini belum mendukung rekaman suara. Silakan ketik jawaban Anda.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const { mimeType } = pickSupportedAudioMime();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setElapsedSec(0);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const duration = Math.min(
          MAX_VOICE_DURATION_SEC,
          Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        );
        stopTracks();
        setRecording(false);
        if (blob.size === 0) {
          setError("Rekaman kosong. Coba rekam lagi.");
          return;
        }
        if (value?.previewUrl) URL.revokeObjectURL(value.previewUrl);
        onChange({
          questionId,
          blob,
          mimeType: finalMime,
          durationSec: duration,
          previewUrl: URL.createObjectURL(blob),
        });
      };

      recorder.start();
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsedSec(secs);
        if (secs >= MAX_VOICE_DURATION_SEC && recorder.state === "recording") {
          recorder.stop();
        }
      }, 250);
    } catch {
      stopTracks();
      setRecording(false);
      setError("Izin mikrofon ditolak atau mikrofon tidak tersedia. Anda tetap bisa mengetik jawaban.");
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    }
  }

  function clearRecording() {
    if (value?.previewUrl) URL.revokeObjectURL(value.previewUrl);
    onChange(undefined);
    setError(null);
  }

  return (
    <div className="rounded-xl border border-ink-line bg-white p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink-soft">
          Atau jawab dengan voice note (maks. 2 menit)
        </span>
        {recording && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-merah-t px-2.5 py-0.5 text-xs font-bold text-merah tabular-nums">
            <span className="size-2 animate-pulse rounded-full bg-merah" />
            Merekam {formatSeconds(elapsedSec)} / 2:00
          </span>
        )}
      </div>

      {!value && !recording && (
        <div className="mt-2.5 flex items-center gap-2">
          <AppButton
            type="button"
            variant="white"
            size="sm"
            disabled={disabled || !supported}
            onClick={startRecording}
          >
            <Mic size={15} />
            Rekam voice note
          </AppButton>
          {!supported && (
            <span className="text-xs text-ink-soft">Tidak didukung di browser ini.</span>
          )}
        </div>
      )}

      {recording && (
        <div className="mt-2.5">
          <AppButton type="button" variant="destructive" size="sm" onClick={stopRecording}>
            <Square size={14} />
            Selesai merekam
          </AppButton>
        </div>
      )}

      {value && !recording && (
        <div className="mt-2.5 flex flex-col gap-2.5">
          <audio controls src={value.previewUrl} className="h-10 w-full" preload="metadata" />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
            <span className="tabular-nums">Durasi: {formatSeconds(value.durationSec)} · Siap dikirim</span>
            <div className="flex items-center gap-2">
              <AppButton
                type="button"
                variant="white"
                size="sm"
                disabled={disabled}
                onClick={startRecording}
              >
                <RotateCcw size={13} />
                Rekam ulang
              </AppButton>
              <AppButton
                type="button"
                variant="dangerGhost"
                size="sm"
                disabled={disabled}
                onClick={clearRecording}
              >
                <Trash2 size={13} />
                Hapus
              </AppButton>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

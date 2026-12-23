"use client";

import type { PublicSurveyCampaign } from "@/apis/pre-training-survey";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppTextArea from "@/components/fields/AppTextArea";
import SurveyVoiceRecorderBIZ, {
  uploadSurveyVoiceNote,
  type RecordedVoiceNote,
} from "@/components/fields/SurveyVoiceRecorderBIZ";
import { LogoAilene } from "@/components/svg/LogoAilene";
import { submitPublicSurveyResponse } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import {
  B1_DURATION_OPTIONS,
  B1_FREQUENCY_OPTIONS,
  B1_TOOL_OPTIONS,
  C1_FREQUENCY_OPTIONS,
  C2_AI_TOOL_OPTIONS,
  C3_USE_CASE_OPTIONS,
  C4_SCENARIO_OPTIONS,
  C5_BEHAVIOUR_OPTIONS,
  C6_SCALE,
  D4_OFFICIAL_TOOL_OPTIONS,
  D5_CONCERN_OPTIONS,
  JOB_LEVEL_OPTIONS,
  SURVEY_CONSENT_TEXT,
  VOICE_QUESTION_IDS,
  createEmptyAnswers,
  createEmptyManualTask,
  surveyOpeningText,
  validateSection,
  type ManualTaskItem,
  type PreTrainingSurveyAnswers,
  type VoicePresence,
  type VoiceQuestionId,
} from "@/lib/pre-training-survey";
import { showErrorToast } from "@/lib/toast";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Loader2,
  Mic,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

type Phase = "intro" | "form" | "done";
type SectionNumber = 1 | 2 | 3 | 4;

type StoredDraft = {
  section: SectionNumber;
  consentAt: string | null;
  answers: PreTrainingSurveyAnswers;
};

const SECTION_META: Record<SectionNumber, { code: string; title: string; subtitle: string }> = {
  1: { code: "Bagian A · Profil", title: "Tentang peran Anda", subtitle: "Hanya dipakai untuk memetakan kebutuhan per divisi." },
  2: { code: "Bagian B · Pekerjaan saat ini", title: "Pekerjaan manual & rutin", subtitle: "Jawaban Anda menjadi bahan studi kasus dan latihan di kelas." },
  3: { code: "Bagian C · Penggunaan AI saat ini", title: "Kebiasaan memakai AI", subtitle: "Tidak ada jawaban benar atau salah — jawab sesuai kondisi sekarang." },
  4: { code: "Bagian D · Ekspektasi", title: "Target & ekspektasi training", subtitle: "Bantu trainer menyiapkan materi yang paling berdampak untuk Anda." },
};

function draftKey(token: string): string {
  return `ailene-pretraining-survey:${token}`;
}

function readDraft(token: string): StoredDraft | null {
  try {
    const raw = window.localStorage.getItem(draftKey(token));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    const base = createEmptyAnswers();
    const merged: PreTrainingSurveyAnswers = {
      ...base,
      ...(parsed.answers ?? {}),
      B1:
        Array.isArray(parsed.answers?.B1) && parsed.answers.B1.length > 0
          ? parsed.answers.B1.slice(0, 3)
          : base.B1,
      C2: Array.isArray(parsed.answers?.C2) ? parsed.answers.C2 : [],
      C3: Array.isArray(parsed.answers?.C3) ? parsed.answers.C3 : [],
      D3:
        Array.isArray(parsed.answers?.D3) && parsed.answers.D3.length > 0
          ? parsed.answers.D3
          : [""],
      D5: Array.isArray(parsed.answers?.D5) ? parsed.answers.D5 : [],
    };
    const sec = Number(parsed.section);
    const section: SectionNumber = sec >= 1 && sec <= 4 ? (sec as SectionNumber) : 1;
    return {
      section,
      consentAt: typeof parsed.consentAt === "string" ? parsed.consentAt : null,
      answers: merged,
    };
  } catch {
    return null;
  }
}

function writeDraft(token: string, draft: StoredDraft | null) {
  try {
    if (draft) window.localStorage.setItem(draftKey(token), JSON.stringify(draft));
    else window.localStorage.removeItem(draftKey(token));
  } catch {
    // Private browsing or blocked storage: form still works cleanly.
  }
}

function toggleMultiWithExclusive(
  current: string[],
  value: string,
  options: readonly { value: string; exclusive?: boolean }[]
): string[] {
  const clicked = options.find((o) => o.value === value);
  if (current.includes(value)) {
    return current.filter((v) => v !== value);
  }
  if (clicked?.exclusive) {
    return [value];
  }
  const exclusives = new Set(options.filter((o) => o.exclusive).map((o) => o.value));
  return [...current.filter((v) => !exclusives.has(v)), value];
}

export default function PreTrainingSurveyPageBIZ({
  token,
  campaign,
}: {
  token: string;
  campaign: PublicSurveyCampaign;
}) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [section, setSection] = useState<SectionNumber>(1);
  const [consentAt, setConsentAt] = useState<string | null>(null);
  const [answers, setAnswers] = useState<PreTrainingSurveyAnswers>(createEmptyAnswers);
  const [voices, setVoices] = useState<Partial<Record<VoiceQuestionId, RecordedVoiceNote>>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consentError, setConsentError] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [submitProgress, setSubmitProgress] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const saved = readDraft(token);
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnswers(saved.answers);
      setSection(saved.section);
      setConsentAt(saved.consentAt);
      const hasAny =
        !!saved.answers.A1.trim() ||
        !!saved.answers.A2.trim() ||
        !!saved.answers.B2.trim() ||
        !!saved.answers.D1.trim();
      setHasDraft(hasAny);
    }
    setDraftLoaded(true);
  }, [token]);

  useEffect(() => {
    if (draftLoaded && phase !== "done") {
      writeDraft(token, { section, consentAt, answers });
    }
  }, [token, draftLoaded, phase, section, consentAt, answers]);

  useEffect(() => {
    if (phase !== "form") return;
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [phase, section]);

  const voicePresence: VoicePresence = {
    B2: !!voices.B2,
    D1: !!voices.D1,
    D2: !!voices.D2,
    D6: !!voices.D6,
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      const uploadedMedia = [];
      const voiceCount = VOICE_QUESTION_IDS.filter((question) => !!voices[question]).length;
      for (const qid of VOICE_QUESTION_IDS) {
        const note = voices[qid];
        if (!note) continue;
        setSubmitProgress(`Menyimpan rekaman ${uploadedMedia.length + 1} dari ${voiceCount}...`);
        const uploaded = await uploadSurveyVoiceNote(token, note);
        uploadedMedia.push({ question_id: qid, ...uploaded });
      }
      const cleanedAnswers: PreTrainingSurveyAnswers = {
        ...answers,
        D3: answers.D3.map((u) => u.trim()).filter(Boolean),
      };
      setSubmitProgress("Menyimpan jawaban dan rekaman...");
      return requireApiData(
        await submitPublicSurveyResponse({
          token,
          consent_at: consentAt ?? new Date().toISOString(),
          answers: cleanedAnswers,
          media: uploadedMedia,
        })
      );
    },
    onSuccess: () => {
      Object.values(voices).forEach((voice) => { if (voice?.previewUrl) URL.revokeObjectURL(voice.previewUrl); });
      setVoices({});
      writeDraft(token, null);
      setPhase("done");
    },
    onError: (err) => showErrorToast(err, "Gagal mengirim jawaban. Silakan coba lagi."),
    onSettled: () => setSubmitProgress(null),
  });

  function startSurvey() {
    if (!consentAt) {
      setConsentError(true);
      return;
    }
    setConsentError(false);
    setPhase("form");
  }

  function handleNext(event: FormEvent) {
    event.preventDefault();
    if (submitMutation.isPending) return;
    const nextErrors = validateSection(section, answers, voicePresence);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    if (section < 4) {
      setSection((s) => (s + 1) as SectionNumber);
      return;
    }
    // Re-check all earlier sections before final submission.
    for (const s of [1, 2, 3, 4] as SectionNumber[]) {
      const sectionErrs = validateSection(s, answers, voicePresence);
      if (Object.keys(sectionErrs).length > 0) {
        setSection(s);
        setErrors(sectionErrs);
        return;
      }
    }
    if (!consentAt) {
      setPhase("intro");
      setConsentError(true);
      return;
    }
    submitMutation.mutate();
  }

  function handleBack() {
    setErrors({});
    if (section === 1) setPhase("intro");
    else setSection((s) => (s - 1) as SectionNumber);
  }

  function updateTask(index: number, patch: Partial<ManualTaskItem>) {
    setAnswers((prev) => ({
      ...prev,
      B1: prev.B1.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    }));
  }

  function toggleTaskTool(index: number, tool: string) {
    setAnswers((prev) => ({
      ...prev,
      B1: prev.B1.map((item, idx) => {
        if (idx !== index) return item;
        const exists = item.tools.includes(tool);
        return {
          ...item,
          tools: exists ? item.tools.filter((t) => t !== tool) : [...item.tools, tool],
        };
      }),
    }));
  }

  if (phase === "done") {
    const firstName = answers.A1.trim().split(" ")[0];
    return (
      <div className="flex min-h-dvh items-center justify-center bg-off px-5 text-ink">
        <div className="flex w-full max-w-md flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-lime-bright text-forest-deep">
            <Check size={28} strokeWidth={3} />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold">
            Terima kasih{firstName ? `, ${firstName}` : ""}!
          </h1>
          <p className="mt-3 leading-relaxed text-ink-soft">
            Jawaban Anda untuk pre-training survey <b>{campaign.client_name}</b> sudah kami terima.
            Tim Ailene akan menggunakannya untuk menyusun materi yang paling relevan dengan pekerjaan
            Anda sehari-hari. Anda boleh menutup halaman ini.
          </p>
        </div>
      </div>
    );
  }

  if (phase === "intro") {
    return (
      <div className="flex min-h-dvh flex-col bg-off text-ink">
        <header className="mx-auto w-full max-w-xl px-5 pt-5">
          <LogoAilene className="h-6 w-auto text-ink" />
        </header>
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 pt-8 pb-10 sm:pt-14">
          <div className="flex flex-col gap-3">
            <span className="w-fit rounded-full bg-biz-lime/45 px-3 py-1 text-xs font-bold text-biz-forest">
              Pre-Training Survey · {campaign.client_name}
            </span>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Bantu kami menyiapkan materi training AI untuk tim Anda
            </h1>
            <p className="text-base leading-relaxed text-ink-soft">
              {surveyOpeningText(campaign.client_name)}
            </p>
          </div>

          <ul className="grid gap-3 rounded-2xl border border-ink-line bg-white p-4 sm:grid-cols-2">
            <li className="flex items-start gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-bright text-forest-deep">
                <Clock3 size={17} />
              </span>
              <div>
                <p className="text-sm font-bold">Sekitar 7–8 menit</p>
                <p className="text-xs leading-relaxed text-ink-soft">
                  4 bagian singkat. Draft tersimpan otomatis di browser Anda.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-bright text-forest-deep">
                <Mic size={17} />
              </span>
              <div>
                <p className="text-sm font-bold">Bisa ketik atau voice note</p>
                <p className="text-xs leading-relaxed text-ink-soft">
                  Setiap pertanyaan isian panjang bisa dijawab dengan rekaman suara.
                </p>
              </div>
            </li>
          </ul>

          <div
            className={`rounded-2xl border bg-white p-4 ${
              consentError ? "border-red-500 ring-2 ring-red-500/15" : "border-ink-line"
            }`}
          >
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-claude">
              <ShieldCheck size={15} />
              Persetujuan Data (UU PDP)
            </div>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={!!consentAt}
                onChange={(event) => {
                  setConsentAt(event.target.checked ? new Date().toISOString() : null);
                  if (event.target.checked) setConsentError(false);
                }}
                className="mt-1 size-4.5 shrink-0 accent-claude"
              />
              <span className="text-sm leading-relaxed text-ink">{SURVEY_CONSENT_TEXT}</span>
            </label>
            {consentError && (
              <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
                Centang persetujuan terlebih dahulu untuk memulai survey.
              </p>
            )}
          </div>

          <div className="mt-auto pt-2">
            <AppButton type="button" variant="forest" size="cta" className="w-full" onClick={startSurvey}>
              {hasDraft ? "Lanjutkan Survey" : "Mulai Survey"}
              <ArrowRight size={18} />
            </AppButton>
          </div>
        </main>
      </div>
    );
  }

  const meta = SECTION_META[section];
  const progressPct = Math.round((section / 4) * 100);

  return (
    <form noValidate onSubmit={handleNext} className="flex min-h-dvh flex-col bg-off text-ink">
      <header className="sticky top-0 z-10 border-b border-ink-line bg-off/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3 px-5 py-3">
          <LogoAilene className="h-5 w-auto text-ink" />
          <span className="text-xs font-semibold tabular-nums text-ink-soft">
            Bagian {section} dari 4
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progres survey"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          className="h-1 w-full bg-ink-line"
        >
          <div
            className="h-full rounded-full bg-claude transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 py-7 sm:py-10">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-bold uppercase tracking-wide text-claude">{meta.code}</p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-extrabold leading-tight tracking-tight outline-none"
          >
            {meta.title}
          </h1>
          <p className="text-sm text-ink-soft">{meta.subtitle}</p>
        </div>

        {/* SECTION A: Profil */}
        {section === 1 && (
          <div className="flex flex-col gap-5 rounded-2xl border border-ink-line bg-white p-5">
            <AppInput
              inputId="survey-a1"
              label="A1. Nama"
              required
              autoComplete="name"
              placeholder="Nama lengkap Anda"
              value={answers.A1}
              errorMessage={errors.A1}
              onChange={(e) => setAnswers((p) => ({ ...p, A1: e.target.value }))}
            />
            <AppInput
              inputId="survey-a2"
              label="A2. Divisi / departemen"
              required
              placeholder="Contoh: Finance, HR, Sales, Operations"
              value={answers.A2}
              errorMessage={errors.A2}
              onChange={(e) => setAnswers((p) => ({ ...p, A2: e.target.value }))}
            />
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold">
                A3. Level jabatan <span className="text-red-500">*</span>
              </p>
              <div className="grid gap-2">
                {JOB_LEVEL_OPTIONS.map((opt) => {
                  const selected = answers.A3 === opt;
                  return (
                    <AppButton
                      key={opt}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="choice"
                      aria-pressed={selected}
                      onClick={() => setAnswers((p) => ({ ...p, A3: opt }))}
                    >
                      <span className="flex-1">{opt}</span>
                      {selected && <Check size={16} className="text-biz-forest" />}
                    </AppButton>
                  );
                })}
              </div>
              {errors.A3 && <p className="text-xs font-medium text-red-600">{errors.A3}</p>}
            </div>
          </div>
        )}

        {/* SECTION B: Pekerjaan saat ini */}
        {section === 2 && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-sm font-bold">
                  B1. Sebutkan sampai 3 pekerjaan yang paling sering Anda lakukan dan masih manual atau makan waktu.{" "}
                  <span className="text-red-500">*</span>
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">Minimal 1 pekerjaan wajib diisi.</p>
              </div>

              {answers.B1.map((task, idx) => (
                <div key={idx} className="flex flex-col gap-3.5 rounded-2xl border border-ink-line bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-claude">
                      Pekerjaan #{idx + 1}
                    </span>
                    {answers.B1.length > 1 && (
                      <AppButton
                        type="button"
                        variant="dangerGhost"
                        size="sm"
                        onClick={() =>
                          setAnswers((p) => ({ ...p, B1: p.B1.filter((_, i) => i !== idx) }))
                        }
                      >
                        <Trash2 size={14} />
                        Hapus
                      </AppButton>
                    )}
                  </div>

                  <AppInput
                    inputId={`survey-b1-name-${idx}`}
                    label="Nama pekerjaan"
                    required
                    placeholder="Contoh: Rekap laporan penjualan mingguan dari cabang"
                    value={task.name}
                    onChange={(e) => updateTask(idx, { name: e.target.value })}
                  />

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-ink-soft">Frekuensi *</span>
                      <div className="flex flex-wrap gap-1.5">
                        {B1_FREQUENCY_OPTIONS.map((freq) => {
                          const active = task.frequency === freq;
                          return (
                            <AppButton
                              key={freq}
                              type="button"
                              variant={active ? "choiceBizActive" : "choiceBiz"}
                              size="sm"
                              aria-pressed={active}
                              onClick={() => updateTask(idx, { frequency: freq })}
                            >
                              {freq}
                            </AppButton>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-ink-soft">Waktu per kali *</span>
                      <div className="flex flex-wrap gap-1.5">
                        {B1_DURATION_OPTIONS.map((dur) => {
                          const active = task.duration === dur;
                          return (
                            <AppButton
                              key={dur}
                              type="button"
                              variant={active ? "choiceBizActive" : "choiceBiz"}
                              size="sm"
                              aria-pressed={active}
                              onClick={() => updateTask(idx, { duration: dur })}
                            >
                              {dur}
                            </AppButton>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink-soft">Tools yang dipakai (boleh lebih dari satu) *</span>
                    <div className="flex flex-wrap gap-1.5">
                      {B1_TOOL_OPTIONS.map((tool) => {
                        const active = task.tools.includes(tool);
                        return (
                          <AppButton
                            key={tool}
                            type="button"
                            variant={active ? "choiceBizActive" : "choiceBiz"}
                            size="sm"
                            aria-pressed={active}
                            onClick={() => toggleTaskTool(idx, tool)}
                          >
                            {tool}
                          </AppButton>
                        );
                      })}
                    </div>
                  </div>

                  {errors[`B1_${idx}`] && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {errors[`B1_${idx}`]}
                    </p>
                  )}
                </div>
              ))}

              {answers.B1.length < 3 && (
                <AppButton
                  type="button"
                  variant="outlineDashed"
                  size="dashed"
                  onClick={() => setAnswers((p) => ({ ...p, B1: [...p.B1, createEmptyManualTask()] }))}
                >
                  <Plus size={15} />
                  Tambah pekerjaan manual ({answers.B1.length}/3)
                </AppButton>
              )}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <label htmlFor="survey-b2" className="text-sm font-bold">
                B2. Dari pekerjaan tadi, mana yang paling ingin Anda serahkan ke AI? Ceritakan prosesnya sekarang langkah demi langkah.{" "}
                <span className="text-red-500">*</span>
              </label>
              <AppTextArea
                textAreaId="survey-b2"
                rows={4}
                placeholder="Ceritakan alurnya dari awal sampai akhir (atau rekam voice note di bawah)..."
                className="bg-off text-base sm:text-sm"
                value={answers.B2}
                onChange={(e) => setAnswers((p) => ({ ...p, B2: e.target.value }))}
              />
              <SurveyVoiceRecorderBIZ
                questionId="B2"
                value={voices.B2}
                disabled={submitMutation.isPending}
                onChange={(note) => setVoices((p) => ({ ...p, B2: note }))}
              />
              {errors.B2 && <p role="alert" className="text-xs font-medium text-red-600">{errors.B2}</p>}
            </div>

            <div className="rounded-2xl border border-ink-line bg-white p-4">
              <AppInput
                inputId="survey-b3"
                label="B3. Dokumen atau output apa yang paling sering Anda buat? (Opsional)"
                placeholder="Contoh: laporan mingguan, rekap penjualan, email ke vendor"
                value={answers.B3}
                onChange={(e) => setAnswers((p) => ({ ...p, B3: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* SECTION C: Penggunaan AI saat ini */}
        {section === 3 && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                C1. Seberapa sering Anda memakai AI (ChatGPT, Copilot, Gemini, Claude, dll.) untuk pekerjaan?{" "}
                <span className="text-red-500">*</span>
              </p>
              <div className="grid gap-2">
                {C1_FREQUENCY_OPTIONS.map((opt) => {
                  const selected = answers.C1 === opt;
                  return (
                    <AppButton
                      key={opt}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="choice"
                      aria-pressed={selected}
                      onClick={() => setAnswers((p) => ({ ...p, C1: opt }))}
                    >
                      <span className="flex-1">{opt}</span>
                      {selected && <Check size={16} className="text-biz-forest" />}
                    </AppButton>
                  );
                })}
              </div>
              {errors.C1 && <p role="alert" className="text-xs font-medium text-red-600">{errors.C1}</p>}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                C2. Tools AI apa yang pernah Anda pakai? <span className="text-red-500">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {C2_AI_TOOL_OPTIONS.map((opt) => {
                  const selected = answers.C2.includes(opt.value);
                  return (
                    <AppButton
                      key={opt.value}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="md"
                      aria-pressed={selected}
                      onClick={() =>
                        setAnswers((p) => ({
                          ...p,
                          C2: toggleMultiWithExclusive(p.C2, opt.value, C2_AI_TOOL_OPTIONS),
                        }))
                      }
                    >
                      {opt.label}
                    </AppButton>
                  );
                })}
              </div>
              {errors.C2 && <p role="alert" className="text-xs font-medium text-red-600">{errors.C2}</p>}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">C3. Biasanya untuk apa? (Opsional, boleh pilih lebih dari satu)</p>
              <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                {C3_USE_CASE_OPTIONS.map((opt) => {
                  const selected = answers.C3.includes(opt.value);
                  const description = "description" in opt ? opt.description : undefined;
                  return (
                    <AppButton
                      key={opt.value}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="choice"
                      aria-pressed={selected}
                      onClick={() =>
                        setAnswers((p) => ({
                          ...p,
                          C3: toggleMultiWithExclusive(p.C3, opt.value, C3_USE_CASE_OPTIONS),
                        }))
                      }
                    >
                      <span className="flex min-w-0 flex-col gap-0.5 self-start wrap-break-word">
                        <span>{opt.label}</span>
                        {description && (
                          <span className="text-xs font-normal text-ink-soft">{description}</span>
                        )}
                      </span>
                    </AppButton>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                C4. Anda minta AI meringkas laporan, tapi hasilnya terlalu umum. Apa yang biasanya Anda lakukan?{" "}
                <span className="text-red-500">*</span>
              </p>
              <div className="grid gap-2">
                {C4_SCENARIO_OPTIONS.map((opt) => {
                  const selected = answers.C4 === opt.value;
                  return (
                    <AppButton
                      key={opt.value}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="choice"
                      aria-pressed={selected}
                      onClick={() => setAnswers((p) => ({ ...p, C4: opt.value }))}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase ${
                          selected ? "bg-biz-forest text-white" : "border border-ink-line bg-off text-ink-soft"
                        }`}
                      >
                        {opt.value}
                      </span>
                      <span className="flex-1">{opt.label}</span>
                    </AppButton>
                  );
                })}
              </div>
              {errors.C4 && <p role="alert" className="text-xs font-medium text-red-600">{errors.C4}</p>}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                C5. Mana yang paling menggambarkan Anda? <span className="text-red-500">*</span>
              </p>
              <div className="grid gap-2">
                {C5_BEHAVIOUR_OPTIONS.map((opt) => {
                  const selected = answers.C5 === opt.value;
                  return (
                    <AppButton
                      key={opt.value}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="choice"
                      aria-pressed={selected}
                      onClick={() => setAnswers((p) => ({ ...p, C5: opt.value }))}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase ${
                          selected ? "bg-biz-forest text-white" : "border border-ink-line bg-off text-ink-soft"
                        }`}
                      >
                        {opt.value}
                      </span>
                      <span className="flex-1">{opt.label}</span>
                    </AppButton>
                  );
                })}
              </div>
              {errors.C5 && <p role="alert" className="text-xs font-medium text-red-600">{errors.C5}</p>}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                C6. Seberapa percaya diri Anda memakai AI untuk pekerjaan? <span className="text-red-500">*</span>
              </p>
              <div className="grid grid-cols-5 gap-2">
                {C6_SCALE.map((n) => {
                  const selected = answers.C6 === n;
                  return (
                    <AppButton
                      key={n}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="rating"
                      aria-pressed={selected}
                      onClick={() => setAnswers((p) => ({ ...p, C6: n }))}
                    >
                      {n}
                    </AppButton>
                  );
                })}
              </div>
              <div className="flex justify-between text-xs text-ink-soft">
                <span>1 · Belum percaya diri</span>
                <span>5 · Sangat percaya diri</span>
              </div>
              {errors.C6 && <p role="alert" className="text-xs font-medium text-red-600">{errors.C6}</p>}
            </div>
          </div>
        )}

        {/* SECTION D: Ekspektasi */}
        {section === 4 && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <label htmlFor="survey-d1" className="text-sm font-bold">
                D1. Apa yang Anda harapkan bisa dikerjakan AI untuk Anda? <span className="text-red-500">*</span>
              </label>
              <AppTextArea
                textAreaId="survey-d1"
                rows={4}
                placeholder="Ceritakan harapan Anda terhadap AI di pekerjaan sehari-hari..."
                className="bg-off text-base sm:text-sm"
                value={answers.D1}
                onChange={(e) => setAnswers((p) => ({ ...p, D1: e.target.value }))}
              />
              <SurveyVoiceRecorderBIZ
                questionId="D1"
                value={voices.D1}
                disabled={submitMutation.isPending}
                onChange={(note) => setVoices((p) => ({ ...p, D1: note }))}
              />
              {errors.D1 && <p role="alert" className="text-xs font-medium text-red-600">{errors.D1}</p>}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <label htmlFor="survey-d2" className="text-sm font-bold">
                D2. Kalau training ini berhasil, 1 bulan lagi apa yang bisa Anda lakukan yang sekarang belum bisa?{" "}
                <span className="text-red-500">*</span>
              </label>
              <AppTextArea
                textAreaId="survey-d2"
                rows={4}
                placeholder="Gambaran hasil nyata yang ingin Anda capai 1 bulan setelah training..."
                className="bg-off text-base sm:text-sm"
                value={answers.D2}
                onChange={(e) => setAnswers((p) => ({ ...p, D2: e.target.value }))}
              />
              <SurveyVoiceRecorderBIZ
                questionId="D2"
                value={voices.D2}
                disabled={submitMutation.isPending}
                onChange={(note) => setVoices((p) => ({ ...p, D2: note }))}
              />
              {errors.D2 && <p role="alert" className="text-xs font-medium text-red-600">{errors.D2}</p>}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                D3. Pernah lihat contoh pemakaian AI yang ingin Anda bisa juga? Tempel link-nya (YouTube, TikTok, Instagram, artikel). (Opsional)
              </p>
              <div className="flex flex-col gap-2">
                {answers.D3.map((url, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="flex-1">
                      <AppInput
                        inputId={`survey-d3-${idx}`}
                        type="url"
                        placeholder="https://..."
                        value={url}
                        onChange={(e) =>
                          setAnswers((p) => ({
                            ...p,
                            D3: p.D3.map((v, i) => (i === idx ? e.target.value : v)),
                          }))
                        }
                      />
                    </div>
                    {answers.D3.length > 1 && (
                      <AppButton
                        type="button"
                        variant="dangerGhost"
                        size="icon"
                        aria-label="Hapus link"
                        onClick={() =>
                          setAnswers((p) => ({ ...p, D3: p.D3.filter((_, i) => i !== idx) }))
                        }
                      >
                        <Trash2 size={15} />
                      </AppButton>
                    )}
                  </div>
                ))}
                {answers.D3.length < 5 && (
                  <AppButton
                    type="button"
                    variant="white"
                    size="sm"
                    className="w-fit"
                    onClick={() => setAnswers((p) => ({ ...p, D3: [...p.D3, ""] }))}
                  >
                    <Plus size={14} />
                    Tambah link lain
                  </AppButton>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                D4. Tools AI apa yang resmi disediakan kantor Anda? <span className="text-red-500">*</span>
              </p>
              <div className="grid gap-2">
                {D4_OFFICIAL_TOOL_OPTIONS.map((opt) => {
                  const selected = answers.D4 === opt;
                  return (
                    <AppButton
                      key={opt}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="choice"
                      aria-pressed={selected}
                      onClick={() => setAnswers((p) => ({ ...p, D4: opt }))}
                    >
                      <span className="flex-1">{opt}</span>
                      {selected && <Check size={16} className="text-biz-forest" />}
                    </AppButton>
                  );
                })}
              </div>
              {errors.D4 && <p role="alert" className="text-xs font-medium text-red-600">{errors.D4}</p>}
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <p className="text-sm font-bold">
                D5. Apa yang membuat Anda ragu memakai AI untuk pekerjaan? (Opsional, boleh pilih lebih dari satu)
              </p>
              <div className="flex flex-wrap gap-2">
                {D5_CONCERN_OPTIONS.map((opt) => {
                  const selected = answers.D5.includes(opt.value);
                  return (
                    <AppButton
                      key={opt.value}
                      type="button"
                      variant={selected ? "choiceBizActive" : "choiceBiz"}
                      size="md"
                      aria-pressed={selected}
                      onClick={() =>
                        setAnswers((p) => ({
                          ...p,
                          D5: toggleMultiWithExclusive(p.D5, opt.value, D5_CONCERN_OPTIONS),
                        }))
                      }
                    >
                      {opt.label}
                    </AppButton>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-ink-line bg-white p-4">
              <label htmlFor="survey-d6" className="text-sm font-bold">
                D6. Ada hal lain yang ingin Anda sampaikan ke trainer? (Opsional)
              </label>
              <AppTextArea
                textAreaId="survey-d6"
                rows={3}
                placeholder="Pertanyaan, kendala khusus, atau topik tambahan..."
                className="bg-off text-base sm:text-sm"
                value={answers.D6}
                onChange={(e) => setAnswers((p) => ({ ...p, D6: e.target.value }))}
              />
              <SurveyVoiceRecorderBIZ
                questionId="D6"
                value={voices.D6}
                disabled={submitMutation.isPending}
                onChange={(note) => setVoices((p) => ({ ...p, D6: note }))}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="sticky bottom-0 border-t border-ink-line bg-off/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl gap-3 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <AppButton
            type="button"
            variant="white"
            size="cta"
            aria-label="Kembali"
            className="shrink-0"
            onClick={handleBack}
            disabled={submitMutation.isPending}
          >
            <ArrowLeft size={18} />
          </AppButton>
          <AppButton
            type="submit"
            variant="forest"
            size="cta"
            className="w-full"
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {submitProgress ?? "Mengirim jawaban..."}
              </>
            ) : section === 4 ? (
              "Kirim Jawaban"
            ) : (
              <>
                Lanjut ke {SECTION_META[(section + 1) as SectionNumber].code.split("·")[0].trim()}
                <ArrowRight size={18} />
              </>
            )}
          </AppButton>
        </div>
      </footer>
    </form>
  );
}

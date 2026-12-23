// Shared schema, wording, validation, and CSV helpers for the Ailene Pre-Training Survey (BRD MVP).

export type ManualTaskItem = {
  name: string;
  frequency: string;
  duration: string;
  tools: string[];
};

export type PreTrainingSurveyAnswers = {
  A1: string;
  A2: string;
  A3: string;
  B1: ManualTaskItem[];
  B2: string;
  B3: string;
  C1: string;
  C2: string[];
  C3: string[];
  C4: string;
  C5: string;
  C6: number;
  D1: string;
  D2: string;
  D3: string[];
  D4: string;
  D5: string[];
  D6: string;
};

export type VoiceQuestionId = "B2" | "D1" | "D2" | "D6";

export const VOICE_QUESTION_IDS: readonly VoiceQuestionId[] = ["B2", "D1", "D2", "D6"];
export const MAX_VOICE_DURATION_SEC = 120;

export const SURVEY_CONSENT_TEXT =
  "Saya setuju jawaban saya diproses oleh Ailene (PT Pengusaha Muda Indonesia) hanya untuk menyusun materi dan evaluasi training ini. Ringkasan yang dibagikan ke perusahaan tidak menyebut nama saya.";

export function surveyOpeningText(clientName: string): string {
  return `Survey ini sekitar 8 menit. Jawaban Anda dipakai untuk menyusun materi training ${clientName} supaya sesuai dengan pekerjaan Anda sehari-hari. Tidak ada jawaban benar atau salah. Pertanyaan isian bisa dijawab pakai voice note.`;
}

export const JOB_LEVEL_OPTIONS = [
  "Staff",
  "Supervisor",
  "Manager",
  "Head / GM",
  "Direksi",
] as const;

export const B1_FREQUENCY_OPTIONS = ["Harian", "Mingguan", "Bulanan"] as const;
export const B1_DURATION_OPTIONS = ["<15 menit", "15–60 menit", "1–3 jam", ">3 jam"] as const;
export const B1_TOOL_OPTIONS = ["Excel", "Email", "WhatsApp", "ERP/SAP", "Kertas", "Lainnya"] as const;

export const C1_FREQUENCY_OPTIONS = [
  "Tidak pernah",
  "Pernah coba",
  "Mingguan",
  "Harian",
] as const;

export const C2_AI_TOOL_OPTIONS = [
  { value: "ChatGPT", label: "ChatGPT" },
  { value: "Microsoft Copilot", label: "Microsoft Copilot" },
  { value: "Gemini", label: "Gemini" },
  { value: "Claude", label: "Claude" },
  { value: "Meta AI (WhatsApp)", label: "Meta AI (WhatsApp)" },
  { value: "Lainnya", label: "Lainnya" },
  { value: "Belum pernah", label: "Belum pernah", exclusive: true },
] as const;

export const C3_USE_CASE_OPTIONS = [
  { value: "Menulis email/dokumen", label: "Menulis email/dokumen" },
  { value: "Meringkas", label: "Meringkas" },
  { value: "Terjemahan", label: "Terjemahan" },
  { value: "Analisis data/Excel", label: "Analisis data/Excel" },
  { value: "Ide/brainstorm", label: "Ide/brainstorm" },
  { value: "Membuat presentasi", label: "Membuat presentasi" },
  { value: "Rumus/coding", label: "Rumus/coding" },
  { value: "Otomasi", label: "Otomasi" },
  {
    value: "SKILL MD",
    label: "SKILL MD",
    description: "Pakai instruksi yang bisa digunakan ulang untuk tugas rutin.",
  },
  {
    value: "MCP",
    label: "MCP",
    description: "Hubungkan AI ke aplikasi kerja seperti Google Drive atau Notion.",
  },
  {
    value: "Vibe coding",
    label: "Vibe coding",
    description: "Buat aplikasi sederhana dengan menjelaskan idenya ke AI.",
  },
  { value: "Belum pernah", label: "Belum pernah", exclusive: true },
] as const;

export const C4_SCENARIO_OPTIONS = [
  { value: "a", label: "Berhenti, kerjakan sendiri" },
  { value: "b", label: "Ulangi dengan pertanyaan yang mirip" },
  { value: "c", label: "Tambahkan konteks: tujuan, pembaca, format" },
  { value: "d", label: "Beri dokumen sumber, contoh format, dan minta AI bertanya balik dulu" },
] as const;

export const C5_BEHAVIOUR_OPTIONS = [
  { value: "a", label: "Belum tahu AI bisa bantu pekerjaan saya" },
  { value: "b", label: "Saya pakai AI untuk tugas sekali-sekali" },
  { value: "c", label: "Saya punya prompt/cara yang saya pakai berulang" },
  { value: "d", label: "Saya sudah membuat alur kerja otomatis (Custom GPT, Copilot agent, Zapier/Make, script)" },
] as const;

export const C6_SCALE = [1, 2, 3, 4, 5] as const;

export const D4_OFFICIAL_TOOL_OPTIONS = [
  "Microsoft Copilot (M365)",
  "ChatGPT Team/Enterprise",
  "Gemini (Google Workspace)",
  "Tidak ada, saya pakai versi gratis pribadi",
  "Tidak tahu",
] as const;

export const D5_CONCERN_OPTIONS = [
  { value: "Keamanan data perusahaan", label: "Keamanan data perusahaan" },
  { value: "Hasil tidak akurat", label: "Hasil tidak akurat" },
  { value: "Takut pekerjaan tergantikan", label: "Takut pekerjaan tergantikan" },
  { value: "Belum diizinkan kantor", label: "Belum diizinkan kantor" },
  { value: "Tidak punya akses/lisensi", label: "Tidak punya akses/lisensi" },
  { value: "Bingung mulai dari mana", label: "Bingung mulai dari mana" },
  { value: "Tidak ada", label: "Tidak ada", exclusive: true },
  { value: "Lainnya", label: "Lainnya" },
] as const;

export function createEmptyManualTask(): ManualTaskItem {
  return { name: "", frequency: "", duration: "", tools: [] };
}

export function createEmptyAnswers(): PreTrainingSurveyAnswers {
  return {
    A1: "",
    A2: "",
    A3: "",
    B1: [createEmptyManualTask()],
    B2: "",
    B3: "",
    C1: "",
    C2: [],
    C3: [],
    C4: "",
    C5: "",
    C6: 0,
    D1: "",
    D2: "",
    D3: [""],
    D4: "",
    D5: [],
    D6: "",
  };
}

export type VoicePresence = Partial<Record<VoiceQuestionId, boolean>>;

export function validateSection(
  section: 1 | 2 | 3 | 4,
  answers: PreTrainingSurveyAnswers,
  hasVoice: VoicePresence
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (section === 1) {
    if (!answers.A1.trim()) errors.A1 = "Nama wajib diisi.";
    if (!answers.A2.trim()) errors.A2 = "Divisi / departemen wajib diisi.";
    if (!answers.A3.trim()) errors.A3 = "Pilih level jabatan Anda.";
    return errors;
  }

  if (section === 2) {
    if (answers.B1.length < 1) {
      errors.B1 = "Sebutkan minimal 1 pekerjaan manual.";
    } else {
      answers.B1.forEach((item, idx) => {
        if (!item.name.trim() || !item.frequency || !item.duration || item.tools.length === 0) {
          errors[`B1_${idx}`] = "Lengkapi nama pekerjaan, frekuensi, waktu, dan minimal 1 tool.";
        }
      });
    }
    if (!answers.B2.trim() && !hasVoice.B2) {
      errors.B2 = "Isi jawaban teks atau rekam voice note untuk pertanyaan ini.";
    }
    return errors;
  }

  if (section === 3) {
    if (!answers.C1) errors.C1 = "Pilih salah satu jawaban.";
    if (answers.C2.length === 0) errors.C2 = "Pilih minimal satu opsi.";
    if (!answers.C4) errors.C4 = "Pilih salah satu skenario.";
    if (!answers.C5) errors.C5 = "Pilih salah satu gambaran yang paling sesuai.";
    if (answers.C6 < 1 || answers.C6 > 5) errors.C6 = "Pilih skala 1 sampai 5.";
    return errors;
  }

  if (!answers.D1.trim() && !hasVoice.D1) {
    errors.D1 = "Isi jawaban teks atau rekam voice note untuk pertanyaan ini.";
  }
  if (!answers.D2.trim() && !hasVoice.D2) {
    errors.D2 = "Isi jawaban teks atau rekam voice note untuk pertanyaan ini.";
  }
  if (!answers.D4) errors.D4 = "Pilih salah satu jawaban.";
  return errors;
}

export function levelDescription(label: string): string {
  switch (label) {
    case "L0":
      return "L0 · Belum mulai";
    case "L1":
      return "L1 · Coba-coba";
    case "L2":
      return "L2 · Pengguna rutin";
    case "L3":
      return "L3 · Builder";
    default:
      return label;
  }
}

export function buildSurveyPublicUrl(token: string): string {
  const mode = process.env.NEXT_PUBLIC_DOMAIN_MODE;
  if (mode === "local") return `https://biz.example.com:3000/s/${token}`;
  return `https://biz.ailene.id/s/${token}`;
}

export function buildPicWhatsAppMessage(params: {
  picName: string;
  clientName: string;
  deadline: string;
  url: string;
}): string {
  return [
    `Halo Pak/Bu ${params.picName},`,
    "",
    `Berikut link Pre-Training Survey untuk peserta training AI ${params.clientName}.`,
    `Hasil survey ini kami gunakan untuk menyusun materi dan studi kasus sesuai pekerjaan sehari-hari tim.`,
    "",
    `• Waktu pengisian: sekitar 7 menit`,
    `• Pertanyaan isian bisa diketik atau dijawab pakai voice note`,
    `• Mohon bantu diteruskan ke peserta agar diisi paling lambat ${params.deadline}`,
    "",
    params.url,
    "",
    "Terima kasih!",
  ].join("\n");
}

function escapeCsvCell(value: unknown): string {
  const text = String(value ?? "");
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export type SurveyResponseCsvInput = {
  participant_code: string;
  name: string;
  division: string;
  job_level: string;
  level_label: string;
  level_score: number;
  overconfident: boolean;
  submitted_at: string;
  answers: PreTrainingSurveyAnswers;
  media: { question_id: string; transcript: string | null; audio_url: string }[];
};

// Produces UTF-8 CSV with BOM so Microsoft Excel opens Indonesian characters cleanly.
export function buildResponsesCsv(rows: SurveyResponseCsvInput[]): string {
  const headers = [
    "Kode",
    "Nama",
    "Divisi",
    "Level Jabatan",
    "Level AI",
    "Skor Level",
    "Overconfident",
    "Waktu Submit",
    "B1 Pekerjaan Manual",
    "B2 Proses Ingin Diserahkan ke AI",
    "B3 Dokumen/Output Rutin",
    "C1 Frekuensi AI",
    "C2 Tools AI Pernah Dipakai",
    "C3 Penggunaan AI",
    "C4 Skenario Ringkas Laporan",
    "C5 Gambaran Pemakaian",
    "C6 Percaya Diri (1-5)",
    "D1 Harapan AI",
    "D2 Target 1 Bulan Setelah Training",
    "D3 Link Contoh",
    "D4 Tool AI Resmi Kantor",
    "D5 Kekhawatiran",
    "D6 Catatan untuk Trainer",
  ];

  const withVoice = (
    text: string,
    media: SurveyResponseCsvInput["media"],
    qid: VoiceQuestionId
  ) => {
    const items = media.filter((m) => m.question_id === qid);
    const parts = [text.trim()].filter(Boolean);
    for (const item of items) {
      if (item.transcript?.trim()) {
        parts.push(`[Voice] ${item.transcript.trim()}`);
      } else {
        parts.push(`[Voice belum ditranskrip: ${item.audio_url}]`);
      }
    }
    return parts.join(" | ");
  };

  const lines = [headers.map(escapeCsvCell).join(",")];
  for (const r of rows) {
    const a = r.answers;
    const b1Text = (a.B1 ?? [])
      .map((item, idx) => `${idx + 1}. ${item.name} (${item.frequency}, ${item.duration}, tools: ${(item.tools ?? []).join("/")})`)
      .join(" ; ");
    const values = [
      r.participant_code,
      r.name,
      r.division,
      r.job_level,
      levelDescription(r.level_label),
      r.level_score.toFixed(2),
      r.overconfident ? "Ya" : "Tidak",
      r.submitted_at,
      b1Text,
      withVoice(a.B2 ?? "", r.media, "B2"),
      a.B3 ?? "",
      a.C1 ?? "",
      (a.C2 ?? []).join("; "),
      (a.C3 ?? []).join("; "),
      a.C4 ?? "",
      a.C5 ?? "",
      a.C6 ?? "",
      withVoice(a.D1 ?? "", r.media, "D1"),
      withVoice(a.D2 ?? "", r.media, "D2"),
      (a.D3 ?? []).filter(Boolean).join("; "),
      a.D4 ?? "",
      (a.D5 ?? []).join("; "),
      withVoice(a.D6 ?? "", r.media, "D6"),
    ];
    lines.push(values.map(escapeCsvCell).join(","));
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

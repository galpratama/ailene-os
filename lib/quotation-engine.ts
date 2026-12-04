export type RepositoryKind =
  "mom_text" | "mom_file" | "survey" | "whatsapp_summary";
export type QuotationInput = {
  id: number;
  pipeline_id: number;
  kind: RepositoryKind;
  title: string;
  body: string;
  survey_campaign_id: number | null;
  filename: string | null;
  mime_type: string | null;
  created_by_id: string;
  created_at: string;
};
export type CurriculumTopic = {
  name: string;
  minutes: number;
  priority: "core" | "optional";
  tags: string;
  tool_specific: boolean;
};
export type CurriculumModule = {
  code: string;
  name: string;
  minutes: number;
  track: "general" | "developer";
  level: "beginner" | "intermediate" | "advanced";
  tools: string;
  prerequisites: string;
  outcomes: string;
  topics: CurriculumTopic[];
};
export type CurriculumContent = {
  composition_rules: string;
  modules: CurriculumModule[];
};
export type CurriculumPackage = {
  id: number;
  name: string;
  revision: number;
  content: CurriculumContent;
  updated_at: string;
};
export type QuoteModule = CurriculumModule & { rationale: string };
export type QuoteSession = {
  title: string;
  minutes: number;
  modules: QuoteModule[];
};
export type ManualQuotationContent = {
  program_name: string;
  client_name: string;
  pic_name: string;
  prepared_by: string;
  quote_date: string;
  valid_until: string;
  delivery: "online" | "onsite" | "hybrid";
  location: string;
  participants: number;
  background: string;
  approach: string;
  next_steps: string;
  inclusions: string;
  terms: string;
  final_price: number;
  input_ids: number[];
  package_id: number | null;
  package_revision: number | null;
  package_name: string;
  sessions: QuoteSession[];
};
export type ManualQuotation = {
  id: number;
  pipeline_id: number;
  version: number;
  is_current: boolean;
  company_name: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  revision: number;
  status: "draft" | "sent" | "accepted" | "rejected";
  content: ManualQuotationContent;
  sent_at: string | null;
  pdf_sha256: string | null;
};
export type QuotationDocumentEvent = {
  id: number;
  quotation_id: number;
  actor_id: string;
  actor_name: string;
  action: "created" | "updated" | "sent" | "revised" | "accepted" | "rejected";
  created_at: string;
};
export type SurveyInputOption = {
  id: number;
  client_name: string;
  pic_name: string;
  deal_id: number | null;
  response_count: number;
};

export const MAX_QUOTATION_FILE_BYTES = 8 * 1024 * 1024;

export function jakartaDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function newCurriculumTopic(): CurriculumTopic {
  return {
    name: "",
    minutes: 30,
    priority: "core",
    tags: "",
    tool_specific: false,
  };
}
export function newCurriculumModule(): CurriculumModule {
  return {
    code: "",
    name: "",
    minutes: 180,
    track: "general",
    level: "beginner",
    tools: "",
    prerequisites: "",
    outcomes: "",
    topics: [newCurriculumTopic()],
  };
}
export function newQuoteSession(index: number): QuoteSession {
  return { title: `Sesi ${index + 1}`, minutes: 180, modules: [] };
}
export function newManualQuotation(
  clientName: string,
  preparedBy: string,
  inputIds: number[],
): ManualQuotationContent {
  return {
    program_name: "Workshop AI",
    client_name: clientName,
    pic_name: "",
    prepared_by: preparedBy,
    quote_date: jakartaDate(),
    valid_until: "",
    delivery: "onsite",
    location: "",
    participants: 1,
    background: "",
    approach:
      "Before & After: membandingkan output pekerjaan sebelum dan sesudah praktik.\nPraktik langsung dengan contoh yang relevan bagi peserta.\nTools-agnostic, menggunakan data dummy dan human approval.",
    next_steps: "",
    inclusions: "",
    terms: "",
    final_price: 0,
    input_ids: inputIds,
    package_id: null,
    package_revision: null,
    package_name: "Custom",
    sessions: [newQuoteSession(0)],
  };
}
export function sessionTopicMinutes(session: QuoteSession) {
  return session.modules.reduce(
    (sum, module) =>
      sum + module.topics.reduce((total, topic) => total + topic.minutes, 0),
    0,
  );
}

// A manual suggestion only: nothing is removed until the author applies it.
export function fitSessionTopics(session: QuoteSession) {
  const ordered = session.modules.flatMap((module, mi) =>
    module.topics.map((topic, ti) => ({ topic, mi, ti })),
  );
  const kept = new Set<string>();
  let remaining = session.minutes;
  for (const priority of ["core", "optional"] as const) {
    for (const item of ordered.filter(
      (item) => item.topic.priority === priority,
    )) {
      if (item.topic.minutes <= remaining) {
        kept.add(`${item.mi}:${item.ti}`);
        remaining -= item.topic.minutes;
      }
    }
  }
  const dropped = ordered
    .filter((item) => !kept.has(`${item.mi}:${item.ti}`))
    .map((item) => item.topic);
  return {
    session: {
      ...session,
      modules: session.modules
        .map((module, mi) => ({
          ...module,
          topics: module.topics.filter((_, ti) => kept.has(`${mi}:${ti}`)),
        }))
        .filter((module) => module.topics.length > 0),
    },
    dropped,
  };
}

export function manualQuotationErrors(
  content: ManualQuotationContent,
  final = false,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const key of [
    "program_name",
    "client_name",
    "prepared_by",
    "quote_date",
    "valid_until",
  ] as const) {
    if (!content[key].trim()) errors[key] = "Wajib diisi.";
  }
  if (content.valid_until && content.valid_until < content.quote_date)
    errors.valid_until =
      "Tanggal berlaku harus sama atau setelah tanggal penawaran.";
  if (
    !Number.isInteger(content.participants) ||
    content.participants < 1 ||
    content.participants > 100000
  )
    errors.participants = "Isi jumlah peserta 1–100.000.";
  if (
    !Number.isFinite(content.final_price) ||
    content.final_price < 0 ||
    content.final_price > 9999999999999.99
  )
    errors.final_price = "Isi nilai penawaran yang valid.";
  else if (Math.round(content.final_price * 100) / 100 !== content.final_price)
    errors.final_price = "Gunakan maksimum dua angka desimal.";
  if (content.input_ids.length === 0)
    errors.input_ids = "Pilih MoM atau survei P0.";
  if (!content.sessions.length)
    errors.sessions = "Tambahkan setidaknya satu sesi.";
  content.sessions.forEach((session, index) => {
    if (
      !session.title.trim() ||
      !Number.isInteger(session.minutes) ||
      session.minutes < 15 ||
      session.minutes > 1440
    )
      errors[`session-${index}`] = "Isi nama dan durasi sesi (15–1.440 menit).";
    if (
      session.modules.some(
        (module) =>
          !module.code.trim() ||
          !module.name.trim() ||
          !module.outcomes.trim() ||
          !Number.isInteger(module.minutes) ||
          module.minutes < 1 ||
          module.minutes > 1440 ||
          !module.topics.length ||
          module.topics.some(
            (topic) =>
              !topic.name.trim() ||
              !Number.isInteger(topic.minutes) ||
              topic.minutes < 1 ||
              topic.minutes > 480,
          ),
      )
    )
      errors[`session-${index}`] =
        "Lengkapi kode, nama, expected output, durasi, dan topik setiap modul.";
  });
  if (final) {
    if (content.final_price <= 0)
      errors.final_price = "Isi harga final sebelum menandai terkirim.";
    if (content.valid_until < jakartaDate())
      errors.valid_until = "Masa berlaku penawaran sudah lewat.";
    for (const key of ["background", "approach", "terms"] as const)
      if (!content[key].trim()) errors[key] = "Lengkapi sebelum finalisasi.";
    content.sessions.forEach((session, index) => {
      if (
        !session.modules.length ||
        session.modules.some(
          (module) => !module.topics.length || !module.rationale.trim(),
        )
      )
        errors[`session-${index}`] =
          "Pilih materi dan lengkapi alasan setiap modul.";
      if (sessionTopicMinutes(session) > session.minutes)
        errors[`session-${index}`] =
          "Durasi topik melebihi durasi sesi. Sesuaikan topik atau durasi.";
    });
  }
  return errors;
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const result = [...items];
  [result[index], result[target]] = [result[target], result[index]];
  return result;
}

export function quotationFileBlob(base64: string, mime: string) {
  return new Blob(
    [Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))],
    { type: mime },
  );
}
export async function quotationFileBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Berkas gagal dibaca."));
    reader.readAsDataURL(blob);
  });
}

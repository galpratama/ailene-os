import { raporDivisions, raporQuarters, type RaporStatus } from "./biz-home-v2";

export const RAPOR_DEMO_PATH = "/rapor-ai";
export const RAPOR_DEMO_YEAR = 2026;
export function formatDemoNumber(value: number) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(
    value,
  );
}
export const RAPOR_QUARTERS = ["Jan–Mar", "Apr–Jun", "Jul–Sep", "Okt–Des"];
export const RAPOR_HOURS = [
  [8, 9, 8, 4, 1],
  [80, 75, 45, 40, 10],
  [230, 240, 130, 110, 20],
  [410, 380, 190, 220, 40],
];

export const divisionNotes = [
  {
    champion: "Champion Sales",
    evidence: "Draf penawaran & ringkasan akun",
    finding:
      "Workflow penawaran dipakai berulang; cek mutu tetap dilakukan account owner.",
    action: "Replikasi template penawaran ke satu tim tambahan.",
    owner: "Head of Sales",
    due: "Minggu 2",
    goal: "Dua tim memakai template dan mencatat hasil review.",
  },
  {
    champion: "Champion Finance",
    evidence: "Memo rekonsiliasi & analisis selisih",
    finding:
      "Adopsi konsisten. Setiap memo tetap dicocokkan dengan sumber angka.",
    action: "Uji workflow rekonsiliasi pada satu siklus tutup buku.",
    owner: "Finance Manager",
    due: "Minggu 2",
    goal: "Satu siklus selesai dengan rekonsiliasi dan persetujuan reviewer.",
  },
  {
    champion: "Champion HC",
    evidence: "Draf komunikasi & administrasi HC",
    finding:
      "Kebiasaan mulai terbentuk; jaga pemeriksaan bias dan data personal.",
    action: "Tambahkan checklist privasi pada workflow HC.",
    owner: "Head of HC",
    due: "Minggu 3",
    goal: "Seluruh submission baru memiliki pemeriksaan privasi.",
  },
  {
    champion: "Champion Operations",
    evidence: "Ringkasan shift & laporan operasional",
    finding:
      "Pemakaian belum merata antarsift. Pendampingan perlu menyentuh tim malam.",
    action: "Adakan dua lab praktik untuk tim shift malam.",
    owner: "Operations Manager",
    due: "Minggu 1",
    goal: "Dua lab terlaksana dan setiap tim mengirim satu bukti kerja.",
  },
  {
    champion: "Champion Legal",
    evidence: "Draf klausul & ringkasan dokumen",
    finding:
      "Review kebijakan belum selesai. Persetujuan legal tetap menjadi gerbang penggunaan.",
    action: "Finalisasi batas data dan alur review kontrak dengan sponsor.",
    owner: "Head of Legal",
    due: "Minggu 1",
    goal: "Kebijakan disetujui sebelum perluasan workflow.",
  },
];

export type DemoRole = "sponsor" | "student" | "champion";
export type DemoReview = "draft" | "pending" | "revision" | "approved";
export type BusinessCaseInputs = {
  before: number;
  after: number;
  tasks: number;
  people: number;
  rate: number;
  monthlyCost: number;
  setupCost: number;
  realization: number;
};

export const INITIAL_BUSINESS_CASE: BusinessCaseInputs = {
  before: 45,
  after: 25,
  tasks: 12,
  people: 10,
  rate: 100000,
  monthlyCost: 500000,
  setupCost: 3000000,
  realization: 100,
};

export function calculateBusinessCase(input: BusinessCaseInputs) {
  const values = Object.values(input);
  if (values.some((value) => !Number.isFinite(value) || value < 0)) return null;
  if (
    input.before <= 0 ||
    input.after >= input.before ||
    input.tasks <= 0 ||
    input.people <= 0 ||
    input.realization > 100
  )
    return null;
  if (
    input.before > 480 ||
    input.after > 480 ||
    input.tasks > 500 ||
    input.people > 1000 ||
    !Number.isInteger(input.people)
  )
    return null;
  if (
    input.rate > 10000000 ||
    input.monthlyCost > 1000000000 ||
    input.setupCost > 1000000000
  )
    return null;
  const minutes = input.before - input.after;
  const potentialHours = (minutes * input.tasks * input.people) / 60;
  const hours = potentialHours * (input.realization / 100);
  const capacityValue = hours * input.rate;
  const netCapacityValue = capacityValue - input.monthlyCost;
  return {
    minutes,
    potentialHours,
    hours,
    capacityValue,
    netCapacityValue,
    capacityPaybackMonths:
      netCapacityValue > 0 ? input.setupCost / netCapacityValue : null,
  };
}

export type RaporDivision = {
  name: string;
  active: number;
  score: number;
  cases: number;
  hours: number;
  status: RaporStatus;
  baseline: number;
  champion: string;
  evidence: string;
  finding: string;
  action: string;
  owner: string;
  due: string;
  goal: string;
};

// Only the approved simulation in Q4 adds to the fixed, synthetic portfolio.
export function buildDemoReport(
  quarter: number,
  division = "all",
  approvedHours: number | null = null,
) {
  if (!Number.isInteger(quarter) || !raporQuarters[quarter])
    throw new RangeError("Unknown demo quarter");
  const rows: RaporDivision[] = raporDivisions
    .map((name, index) => {
      const [active, score, cases, status] = raporQuarters[quarter].rows[index];
      const added =
        quarter === 3 &&
        index === 1 &&
        approvedHours !== null &&
        Number.isFinite(approvedHours) &&
        approvedHours >= 0;
      return {
        name,
        active,
        score,
        status,
        cases: cases + (added ? 1 : 0),
        hours: RAPOR_HOURS[quarter][index] + (added ? approvedHours : 0),
        baseline: raporQuarters[0].rows[index][1],
        ...divisionNotes[index],
      };
    })
    .filter((row) => division === "all" || row.name === division);
  const average = (key: "active" | "score") =>
    rows.length
      ? Math.round(rows.reduce((sum, row) => sum + row[key], 0) / rows.length)
      : null;
  return {
    rows,
    active: average("active"),
    score: average("score"),
    hours: rows.reduce((sum, row) => sum + row.hours, 0),
    cases: rows.reduce((sum, row) => sum + row.cases, 0),
    supported: rows.filter((row) => row.status !== "ok").length,
  };
}

export function reportCsv(
  quarter: number,
  division = "all",
  approvedHours: number | null = null,
) {
  const report = buildDemoReport(quarter, division, approvedHours);
  const cell = (value: unknown) => `"${String(value).replace(/"/g, '""')}"`;
  const lines: unknown[][] = [
    [
      "DEMO SINTETIS — bukan data klien",
      "Tahun",
      RAPOR_DEMO_YEAR,
      "Kuartal",
      quarter + 1,
    ],
    [
      "Divisi",
      "Aktif mingguan (%)",
      "Ailene Score (/100)",
      "Use case terverifikasi",
      "Jam/bulan",
      "Status",
      "Tambahan simulasi disetujui",
    ],
    ...report.rows.map((row) => [
      row.name,
      row.active,
      row.score,
      row.cases,
      row.hours,
      row.status,
      quarter === 3 && row.name === "Finance" && approvedHours !== null
        ? "Ya"
        : "Tidak",
    ]),
    ["Ringkasan", report.active, report.score, report.cases, report.hours],
    [
      "Metode",
      "Aktivitas dan skor dirata-ratakan per divisi dengan bobot setara; jam dan use case dijumlahkan.",
    ],
    [
      "Catatan",
      "Jam adalah estimasi kapasitas terverifikasi dalam skenario; bukan penghematan kas.",
    ],
  ];
  return "\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n");
}

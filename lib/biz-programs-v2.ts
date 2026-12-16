// One source of program facts for the comparison table, FAQ, form, and structured data.

// The form's "Program yang diminati" options; a CTA preselects one, and the visitor can still change it.
export const programInterests = [
  { value: "specialist_hr", label: "Specialist HR / Human Capital" },
  { value: "specialist_marketing", label: "Specialist Marketing" },
  { value: "specialist_finance", label: "Specialist Finance" },
  { value: "specialist_lain", label: "Specialist divisi lain" },
  { value: "workshop_1", label: "Workshop 1 hari" },
  { value: "workshop_2", label: "Workshop 2 hari" },
  { value: "sprint", label: "Transformation Sprint 10 minggu" },
  { value: "lms", label: "LMS perusahaan" },
] as const;

export type ProgramInterest = (typeof programInterests)[number]["value"];

export type ProgramFormat = {
  id: "workshop_1" | "workshop_2" | "sprint";
  name: string;
  // CTA label, kept short so the three table buttons stay on one line.
  short: string;
  duration: string;
  mode: string;
  // Rows of the comparison table, in display order.
  rows: Record<ComparisonRow, string>;
  recommended?: boolean;
};

export const comparisonRows = [
  ["fit", "Cocok untuk"],
  ["duration", "Durasi"],
  ["output", "Output"],
  ["mentoring", "Pendampingan"],
  ["lms", "LMS"],
  ["assessment", "Assessment"],
  ["demoDay", "Demo Day"],
  ["next", "Langkah berikutnya"],
] as const;

export type ComparisonRow = (typeof comparisonRows)[number][0];

export const programFormats: ProgramFormat[] = [
  {
    id: "workshop_1",
    name: "Workshop 1 hari",
    short: "Workshop 1 hari",
    duration: "1 hari",
    mode: "Tatap muka",
    rows: {
      fit: "Tim yang baru mulai dan perlu menyamakan dasar AI",
      duration: "1 hari, mulai 15 peserta",
      output: "Kumpulan prompt siap pakai dan daftar ide AI untuk pekerjaan tim",
      mentoring: "Trainer selama sesi",
      lms: "Tidak termasuk",
      assessment: "Tidak termasuk",
      demoDay: "Tidak",
      next: "Workshop 2 hari atau Transformation Sprint",
    },
  },
  {
    id: "workshop_2",
    name: "Workshop 2 hari",
    short: "Workshop 2 hari",
    duration: "2 hari",
    mode: "Hybrid",
    rows: {
      fit: "Tim yang ingin AI masuk ke workflow harian divisinya",
      duration: "2 hari, mulai 15 peserta",
      output: "Peta use case, prompt per peran, dan rencana tindak lanjut",
      mentoring: "Trainer selama sesi, latihan per peran",
      lms: "Tidak termasuk",
      assessment: "Tidak termasuk",
      demoDay: "Tidak",
      next: "Transformation Sprint untuk mengukur hasilnya",
    },
  },
  {
    id: "sprint",
    name: "Transformation Sprint",
    short: "Sprint",
    duration: "10 minggu",
    mode: "Hybrid",
    recommended: true,
    rows: {
      fit: "Perusahaan yang butuh perubahan cara kerja dan angka untuk Direksi",
      duration: "10 minggu, mulai 15 peserta per kohort",
      output: "Use case terverifikasi, jam dihemat per divisi, dan Rapor AI pertama",
      mentoring: "Delapan lab, satu champion untuk setiap 15 peserta",
      lms: "Termasuk, LMS dengan logo perusahaan",
      assessment: "Di awal dan di minggu 10, per peserta",
      demoDay: "Minggu 10, di depan Direksi",
      next: "Rapor AI setiap kuartal",
    },
  },
];

// Visible on / and /sprint; the same list feeds the FAQPage schema so both always match.
export const v2Faqs = [
  {
    question: "Siapa yang sebaiknya ikut training AI ini?",
    answer:
      "Karyawan yang mengerjakan proses yang ingin diperbaiki, ditambah atasan yang ikut menjaga tindak lanjutnya. Program disusun per level: Komisaris 2 jam, Direksi setengah hari, Manajer 1 hari, dan tim dengan jalur per peran.",
  },
  {
    question: "Apakah peserta perlu bisa coding?",
    answer:
      "Tidak. Peserta berlatih pada pekerjaan nyata tim. Sebelum kelas, kami memilih workflow yang paling sering dikerjakan bersama Anda, lalu setiap lab ditutup dengan output yang langsung bisa dipakai, misalnya template laporan atau SOP. Jalur IT & Engineering adalah satu-satunya yang memakai tools pengembang.",
  },
  {
    question: "Berapa lama programnya?",
    answer:
      "Workshop berjalan 1 atau 2 hari. Transformation Sprint berjalan 10 minggu: dua minggu pengukuran awal, tujuh minggu praktik dengan delapan lab, dan Demo Day di minggu 10.",
  },
  {
    question: "Berapa jumlah peserta minimal?",
    answer:
      "Mulai dari 15 peserta per kohort, yaitu kelompok yang mengikuti program bersamaan. Di Transformation Sprint, setiap 15 peserta didampingi satu champion internal.",
  },
  {
    question: "Apakah training dilakukan online atau onsite?",
    answer:
      "Workshop 1 hari berlangsung tatap muka. Workshop 2 hari dan Transformation Sprint berjalan hybrid, dengan lab tatap muka dan pendampingan jarak jauh. Lokasi dan jadwal disepakati saat konsultasi.",
  },
  {
    question: "Tools AI apa yang dipakai? Apakah perlu membeli lisensi baru?",
    answer:
      "Kami bekerja dengan AI yang sudah Anda bayar, seperti Copilot, Gemini, ChatGPT, atau Claude, di akun dan tenant perusahaan Anda. Jika perusahaan belum memilih alat, kita bahas pilihannya di konsultasi.",
  },
  {
    question: "Bagaimana keamanan data perusahaan kami?",
    answer:
      "NDA dan DPA ditandatangani sebelum hari pertama. Latihan memakai data yang sudah disamarkan, bukan data pelanggan asli, dan kebijakan penggunaan AI disusun selaras UU PDP.",
  },
  {
    question: "Apa bukti hasilnya setelah kelas selesai?",
    answer:
      "Setiap lab menghasilkan output kerja yang bisa diperiksa. Di Transformation Sprint, use case dikirim ke LMS, diverifikasi champion sebelum jamnya dihitung, lalu dirangkum dalam Rapor AI per divisi bersama skor sebelum dan sesudah.",
  },
] as const;

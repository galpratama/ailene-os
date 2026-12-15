export interface SpecialistDivision {
  id: string;
  name: string;
  short: string;
  audience: string;
  challenge: string;
  useCases: string[];
  labOutput: string;
  measure: string;
  tools: string[];
}

// One entry per division; `id` is the anchor used by /specialist#<id> deep links from ads.
export const specialistDivisions: SpecialistDivision[] = [
  {
    id: "executive",
    name: "Executive & Leadership",
    short: "Executive",
    audience: "Direksi, VP, dan kepala unit",
    challenge: "AI sudah dipakai di banyak tim, tetapi arah, prioritas, dan batas risikonya belum diputuskan.",
    useCases: [
      "Briefing eksekutif dari laporan dan notulen yang panjang",
      "Analisis skenario dan risiko sebelum keputusan",
      "Memilih use case AI dengan dampak terbesar per unit",
      "Menyusun kebijakan penggunaan AI dan data",
    ],
    labOutput: "Roadmap adopsi AI unit + memo keputusan",
    measure: "Use case berjalan dan waktu siap keputusan",
    tools: ["Copilot", "ChatGPT", "Claude"],
  },
  {
    id: "sales",
    name: "Sales & Business Development",
    short: "Sales",
    audience: "Account executive, BD, dan sales manager",
    challenge: "Waktu habis untuk riset akun dan administrasi, bukan untuk percakapan dengan calon klien.",
    useCases: [
      "Riset akun dan peta stakeholder sebelum meeting",
      "Outreach personal tanpa menulis dari nol",
      "Latihan objection handling bersama AI",
      "Draf proposal dan ringkasan call ke CRM",
    ],
    labOutput: "Account brief + rangkaian outreach siap kirim",
    measure: "Waktu riset per akun dan tingkat respons",
    tools: ["ChatGPT", "Gemini", "CRM"],
  },
  {
    id: "marketing",
    name: "Marketing & Communications",
    short: "Marketing",
    audience: "Brand, content, performance, dan corporate comms",
    challenge: "Permintaan konten terus naik, sementara suara brand mudah melenceng saat diproduksi cepat.",
    useCases: [
      "Riset audiens dan pemetaan kompetitor",
      "Kalender konten dan variasi copy per kanal",
      "Brief kreatif, storyboard, dan aset visual",
      "Membaca performa kampanye dan menarik insight",
    ],
    labOutput: "Brand voice kit + kalender konten satu bulan",
    measure: "Waktu produksi dan jumlah aset per minggu",
    tools: ["ChatGPT", "Canva AI", "Gemini"],
  },
  {
    id: "hr",
    name: "Human Capital / HR",
    short: "HR",
    audience: "HR ops, talent, learning, dan HRBP",
    challenge: "Pertanyaan karyawan, administrasi, dan laporan berulang menyita waktu, padahal datanya sensitif.",
    useCases: [
      "Asisten HR yang menjawab dari SOP dan kebijakan",
      "Job description, rubrik screening, dan pertanyaan interview",
      "Materi onboarding dan pengumuman internal",
      "Dashboard pipeline kandidat dan laporan terjadwal",
    ],
    labOutput: "Asisten HR berbasis SOP + dashboard kerja",
    measure: "Jam administrasi yang dihemat dan waktu respons",
    tools: ["Copilot", "ClickUp", "LMS Ailene"],
  },
  {
    id: "finance",
    name: "Finance & Accounting",
    short: "Finance",
    audience: "Controller, FP&A, accounting, dan tax",
    challenge: "Angka harus benar. Tim butuh kecepatan AI tanpa kehilangan jejak pemeriksaan.",
    useCases: [
      "Komentar variance dan ringkasan laporan bulanan",
      "Cek anomali dan rekonsiliasi berbantuan AI",
      "Model skenario dan asumsi forecast",
      "Dokumentasi SOP closing yang bisa diaudit",
    ],
    labOutput: "Template variance analysis + daftar periksa verifikasi",
    measure: "Waktu penyusunan laporan dan temuan koreksi",
    tools: ["Copilot in Excel", "ChatGPT", "Claude"],
  },
  {
    id: "operations",
    name: "Operations & Procurement",
    short: "Operations",
    audience: "Operasional, supply chain, dan pengadaan",
    challenge: "Proses berjalan lewat banyak dokumen, tabel, dan laporan manual yang sulit distandarkan.",
    useCases: [
      "SOP dan checklist dari praktik yang sudah ada",
      "Perbandingan vendor dan draf RFQ",
      "Laporan operasional mingguan yang terkirim otomatis",
      "Menemukan bottleneck dari data proses",
    ],
    labOutput: "SOP digital + laporan mingguan terjadwal",
    measure: "Langkah manual yang hilang dan lead time laporan",
    tools: ["Copilot", "ClickUp", "Spreadsheet"],
  },
  {
    id: "it",
    name: "IT & Engineering",
    short: "IT",
    audience: "Developer, infra, data, dan IT support",
    challenge: "Tim ingin agen dan koneksi data, tetapi akses dan keamanan harus tetap terkendali.",
    useCases: [
      "Coding assistant, code review, dan pengujian",
      "Dokumentasi, runbook, dan triage tiket",
      "Menyambungkan AI ke sistem lewat MCP dengan aman",
      "Audit akses agen sebelum dipakai tim lain",
    ],
    labOutput: "Workflow agen yang sudah diaudit + runbook",
    measure: "Lead time tiket dan cakupan dokumentasi",
    tools: ["Claude Code", "GitHub Copilot", "MCP"],
  },
  {
    id: "legal",
    name: "Legal & Compliance",
    short: "Legal",
    audience: "Legal counsel, compliance, dan risk",
    challenge: "Dokumen bersifat rahasia dan satu kesalahan kutipan bisa mahal.",
    useCases: [
      "First-pass review kontrak dengan checklist klausul",
      "Ringkasan regulasi yang bisa ditelusuri ke sumber",
      "Template drafting untuk dokumen berulang",
      "Klasifikasi data sebelum masuk ke AI",
    ],
    labOutput: "Checklist klausul + kebijakan AI internal",
    measure: "Waktu review awal dan konsistensi dokumen",
    tools: ["Copilot", "Claude", "Traffic Light"],
  },
  {
    id: "customer-service",
    name: "Customer Service",
    short: "Customer Service",
    audience: "Agent, team lead, dan QA layanan",
    challenge: "Volume pertanyaan tinggi dan jawaban antaragen sering tidak seragam.",
    useCases: [
      "Knowledge base dan FAQ dari dokumen internal",
      "Template balasan dengan nada yang konsisten",
      "Meringkas dan mengelompokkan keluhan",
      "QA percakapan dan bahan coaching agen",
    ],
    labOutput: "Knowledge base + makro balasan siap pakai",
    measure: "First response time dan konsistensi jawaban",
    tools: ["Copilot", "ChatGPT", "Helpdesk"],
  },
];

export interface SyllabusModule {
  problem: string;
  exercise: string;
  tools: string;
  output: string;
  check: string;
}

// Module tables shown in full on /specialist (no tab needed to read them). Durations are left out until the program owner confirms them.
export const specialistSyllabus: { divisionId: "hr" | "marketing" | "finance"; modules: SyllabusModule[] }[] = [
  {
    divisionId: "hr",
    modules: [
      {
        problem: "Pertanyaan karyawan soal kebijakan datang berulang",
        exercise: "Menyusun asisten yang menjawab dari SOP dan kebijakan perusahaan yang sudah disamarkan",
        tools: "Copilot",
        output: "Asisten HR berbasis SOP",
        check: "Uji dengan pertanyaan nyata; setiap jawaban menunjuk pasal SOP sumbernya",
      },
      {
        problem: "JD dan screening kandidat tidak seragam antarposisi",
        exercise: "Mengubah satu lowongan aktif menjadi JD, rubrik screening, dan pertanyaan interview",
        tools: "Copilot",
        output: "Paket rekrutmen satu posisi",
        check: "Hiring manager menyetujui rubrik; semua kandidat dinilai dengan kriteria yang sama",
      },
      {
        problem: "Materi onboarding dan pengumuman ditulis ulang setiap kali",
        exercise: "Membuat ulang materi onboarding satu divisi beserta dua pengumuman internal",
        tools: "Copilot, LMS Ailene",
        output: "Paket onboarding siap unggah",
        check: "Fakta dicocokkan dengan kebijakan terbaru sebelum dibagikan",
      },
      {
        problem: "Laporan pipeline kandidat disusun manual setiap minggu",
        exercise: "Merancang dashboard dan ringkasan mingguan dari tracker rekrutmen yang ada",
        tools: "ClickUp, Copilot",
        output: "Dashboard kerja dan laporan terjadwal",
        check: "Angka cocok dengan data sumber; waktu penyusunan dicatat sebelum dan sesudah",
      },
    ],
  },
  {
    divisionId: "marketing",
    modules: [
      {
        problem: "Riset audiens dan kompetitor memakan waktu dan tersebar",
        exercise: "Memetakan audiens dan tiga kompetitor dari riset internal dan sumber publik",
        tools: "Gemini, ChatGPT",
        output: "Profil audiens dan peta kompetitor",
        check: "Setiap klaim punya sumber yang bisa dibuka ulang",
      },
      {
        problem: "Suara brand melenceng saat konten diproduksi cepat",
        exercise: "Dari brief nyata, menyusun brand voice lalu variasi copy per kanal",
        tools: "ChatGPT",
        output: "Brand voice kit",
        check: "Brand lead mereview konsistensi tiga draf terhadap brand voice kit",
      },
      {
        problem: "Permintaan konten naik, tim tetap sama",
        exercise: "Menyusun kalender satu bulan beserta brief kreatif dan storyboard",
        tools: "ChatGPT, Canva AI",
        output: "Kalender konten satu bulan",
        check: "Jumlah aset per minggu dan waktu produksi dibandingkan sebelum kelas",
      },
      {
        problem: "Laporan kampanye dibaca sekilas, insight hilang",
        exercise: "Meringkas data satu kampanye dan menurunkan hipotesis eksperimen berikutnya",
        tools: "Gemini, ChatGPT",
        output: "Ringkasan insight dan rencana eksperimen",
        check: "Angka dicocokkan ke dashboard iklan sebelum ringkasan dipakai",
      },
    ],
  },
  {
    divisionId: "finance",
    modules: [
      {
        problem: "Komentar variance menyita waktu saat closing",
        exercise: "Menulis komentar variance dari laporan bulan lalu yang sudah disamarkan",
        tools: "Copilot in Excel",
        output: "Template variance analysis",
        check: "Setiap angka di komentar ditelusuri ke sel sumbernya",
      },
      {
        problem: "Anomali dan selisih rekonsiliasi dicari manual",
        exercise: "Menandai transaksi tidak wajar dan selisih rekonsiliasi pada data contoh",
        tools: "Copilot in Excel, ChatGPT",
        output: "Daftar periksa verifikasi",
        check: "Temuan AI diperiksa manual sebelum koreksi; temuan koreksi dicatat",
      },
      {
        problem: "Forecast hanya punya satu skenario",
        exercise: "Membangun tiga skenario dari asumsi forecast yang sedang dipakai",
        tools: "Copilot in Excel, Claude",
        output: "Model skenario dengan asumsi tertulis",
        check: "Rumus diaudit dan asumsi disetujui pemilik forecast",
      },
      {
        problem: "Langkah closing hanya ada di kepala orang tertentu",
        exercise: "Mendokumentasikan langkah closing dari praktik yang berjalan sekarang",
        tools: "Claude, ChatGPT",
        output: "SOP closing yang bisa diaudit",
        check: "Rekan lain menjalankan SOP tanpa bertanya; jejak pemeriksaan lengkap",
      },
    ],
  },
];

import type { IndustryContent } from "@/lib/biz-industry";

const BCG_PROCUREMENT =
  "https://www.bcg.com/publications/2025/from-buzz-to-bottom-line-cost-reductions-using-genai";
const LEGALON =
  "https://www.artificiallawyer.com/2026/01/12/inhouse-contract-ai-use-accelerating-survey/";
const IBM_HR =
  "https://fortune.com/2024/07/12/ibm-chro-ai-chatbot-rollout-strategy-lessons/";
const SUPPORT_STUDY =
  "https://economics.mit.edu/sites/default/files/2026-11/GenerativeAIatWork_qjae044.pdf";
const SUFFOLK =
  "https://www.constructiondive.com/news/suffolk-mit-ai-shave-costs-schedules-construction/830571/";
const MINING_FORUM =
  "https://www.canadianminingjournal.com/news/mining-forum-ai-begins-paying-off-mckinsey-says/";
const JPMORGAN =
  "https://www.entrepreneur.com/business-news/jpmorgan-ceo-jamie-dimon-ai-saves-the-bank-billions-a-year/498115";
const NVIDIA_RETAIL =
  "https://blogs.nvidia.com/blog/ai-in-retail-cpg-survey-2026";
const WALMART =
  "https://corporate.walmart.com/news/2025/06/24/walmart-unveils-new-ai-powered-tools-to-empower-1-5-million-associates/";
const UNILEVER =
  "https://www.unilever.com/news/news-search/2026/how-unilever-is-creating-demand-systematically-at-scale/";

// Every figure and quote was checked against the linked page on 29 December 2026.
export const industryContent: Record<string, IndustryContent> = {
  "konstruksi-infrastruktur": {
    lead: "Kami latih tim pusat dan tim site memakai AI untuk membaca dokumen tender, merekap laporan proyek, dan mengecek kontrak subkon. Dokumen resminya tetap disahkan pejabat Anda.",
    photos: [
      ["BUMN Karya", "Tim proyek berhelm meninjau pekerjaan pelat beton"],
      ["Jalan tol", "Simpang susun jalan tol dilihat dari udara"],
      ["Gedung", "Gedung tinggi dalam pembangunan dengan derek menara"],
    ],
    highlight: {
      title: "Laporan minggu 18 siap dicek",
      text: "Dari 6 site, 2 kendala ditandai",
    },
    story: {
      title: "Laporan dari site sudah masuk, tapi belum bisa dibaca direksi.",
      copy: [
        "Ada yang kirim lewat WhatsApp, ada yang PDF, ada yang cuma foto papan tulis. Tim pusat menyalin semuanya jadi satu laporan kemajuan, sementara dokumen tender dan kontrak subkon juga menunggu dibaca.",
        "Membaca dokumen tebal, merekap laporan, membandingkan penawaran, dan menyusun naskah dinas bisa dibantu AI. Itu yang kami latihkan per divisi, dengan dokumen proyek Anda sendiri.",
      ],
      caption: "Ilustrasi kurva S dari laporan site",
    },
    approach: {
      title: "Disusun dari cara kerja proyek, bukan kurikulum umum",
      copy: "Kantor pusat dan site punya pekerjaan dan kesiapan yang berbeda. Jadi materinya dipisah, dan tiap latihan memakai format laporan yang memang sudah dipakai.",
      steps: [
        [
          "Banyak lokasi, banyak format",
          "Latihan dimulai dari laporan site yang asli: chat, foto, dan Excel. Hasilnya satu format yang sama untuk semua proyek.",
        ],
        [
          "Dokumen tebal, tenggat ketat",
          "Tim belajar menarik syarat dan risiko dari dokumen tender, lengkap dengan nomor halamannya supaya gampang dicek.",
        ],
        [
          "Kesiapan digital tidak sama",
          "Tim pusat dan tim site dilatih terpisah. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    uses: {
      "Tender & estimasi": {
        division: "legal",
        kpi: "Hari dari dokumen diterima sampai keputusan ikut tender, dan syarat yang terlewat.",
        window: {
          title: "Dokumen tender",
          sub: "312 halaman",
          badge: "2 risiko",
          chip: "Sisa 9 hari",
          body: {
            kind: "doc",
            headline: "Syarat yang harus disiapkan",
            lines: [
              ["Jaminan penawaran 3%", "Hal. 24"],
              ["Pengalaman proyek sejenis", "Hal. 41"],
              ["Denda telat 1 per mil per hari", "Hal. 118", true],
              ["Harga tidak bisa disesuaikan", "Hal. 203", true],
            ],
          },
        },
      },
      "Project control": {
        division: "operations",
        kpi: "Jam menyusun laporan mingguan, dan kendala yang ketahuan di minggu yang sama.",
        window: {
          title: "Kemajuan proyek",
          sub: "Minggu 18",
          badge: "1 terlambat",
          body: {
            kind: "rank",
            rows: [
              ["Proyek A", 82, "82%"],
              ["Proyek B", 54, "54%"],
              ["Proyek C", 71, "71%"],
              ["Proyek D", 36, "36%"],
            ],
          },
          note: {
            icon: "search",
            title: "Kenapa Proyek B telat?",
            text: "Besi datang terlambat 6 hari di area pelat 3.",
            foot: "Sumber: laporan harian 14 Desember",
          },
        },
      },
      Procurement: {
        division: "operations",
        kpi: "Hari dari penawaran masuk sampai rekomendasi, dan biaya tersembunyi yang ketahuan.",
        metric: {
          value: "50%",
          text: "lebih singkat waktu membandingkan dan meringkas penawaran di tim pembelian.",
          source: "BCG, 2025",
          url: BCG_PROCUREMENT,
        },
        window: {
          title: "Penawaran besi beton",
          sub: "3 supplier",
          badge: "Dicek ke PDF",
          body: {
            kind: "rows",
            rows: [
              ["Supplier A", "Rp11.900/kg", "Termasuk kirim"],
              ["Supplier B", "Rp11.450/kg", "Belum ongkir", true],
              ["Supplier C", "Rp12.100/kg", "Tempo 45 hari"],
            ],
          },
        },
      },
      HSE: {
        division: "operations",
        kpi: "Temuan yang berulang, dan hari sampai temuan ditutup.",
        window: {
          title: "Temuan HSE",
          sub: "Triwulan 4",
          badge: "Divalidasi HSE",
          body: {
            kind: "report",
            headline: "Kerja di ketinggian paling sering",
            bars: [32, 40, 36, 58, 66, 84],
            figures: [
              ["Temuan", "46"],
              ["Ketinggian", "19", true],
              ["Sudah ditutup", "38"],
            ],
          },
        },
      },
      "Human Capital": {
        division: "human-capital",
        kpi: "Jam menyusun naskah dinas, dan pertanyaan berulang yang masuk ke HC.",
        metric: {
          value: "94%",
          text: "pertanyaan karyawan IBM dijawab asisten HR. Kasus sensitif tetap ke orang.",
          source: "Fortune, 2024",
          url: IBM_HR,
        },
        window: {
          title: "Asisten kebijakan",
          sub: "Dari SOP Anda",
          badge: "Uji coba",
          body: {
            kind: "chat",
            rows: [
              ["Uang dinas ke site luar Jawa berapa per hari?", true],
              [
                "Rp450 ribu untuk staf, ditambah transport lokal. Ajukan paling lambat 3 hari sebelum berangkat.",
              ],
            ],
            source: "SOP Perjalanan Dinas, pasal 6",
          },
        },
      },
      "Legal & kontrak": {
        division: "legal",
        kpi: "Jam review awal per kontrak subkon, dan klausul wajib yang hilang.",
        metric: {
          value: "3,1 jam",
          text: "rata-rata waktu tim legal perusahaan untuk mereview satu kontrak.",
          source: "LegalOn, 452 responden, 2026",
          url: LEGALON,
        },
        window: {
          title: "Kontrak subkon",
          sub: "18 klausul wajib",
          badge: "2 perlu dicek",
          body: {
            kind: "steps",
            rows: [
              ["Lingkup pekerjaan", "Lengkap", "Ps. 2", true],
              ["Retensi 5%", "Sesuai", "Ps. 8", true],
              ["Asuransi pekerja", "Hilang", "Cek"],
              ["Pemutusan kontrak", "Berbeda", "Ps. 21"],
            ],
          },
        },
      },
    },
    quote: {
      text: "There’s enough evidence out there now that says that this vision is possible. The question is: What do we all do about it?",
      name: "Jit Kee Chin",
      role: "Chief Technology Officer, Suffolk Construction",
      source: "Construction Dive, 2026",
      url: SUFFOLK,
    },
    returns: [
      {
        value: "17-20%",
        text: "biaya proyek yang berpotensi ditekan dengan enam pemakaian AI, dari simulasi satu proyek hunian. Ini hitungan model, bukan hasil proyek jadi.",
        source: "Suffolk & MIT, 2026",
        url: SUFFOLK,
      },
      {
        value: "22-25%",
        text: "waktu pelaksanaan yang berpotensi lebih singkat, dari simulasi yang sama.",
        source: "Suffolk & MIT, 2026",
        url: SUFFOLK,
      },
      {
        value: "31%",
        text: "pemilik usaha konstruksi bilang AI menurunkan biayanya. 24% bilang malah naik.",
        source: "QuickBooks, 809 usaha, 2026",
        url: "https://quickbooks.intuit.com/r/midsize-business/construction-ai-adoption-report/",
      },
    ],
    divisions: {
      "human-capital":
        "Naskah dinas, onboarding, dan pertanyaan kebijakan dari banyak lokasi.",
      operations: "Laporan harian site dan perbandingan penawaran.",
      legal: "Kontrak subkon dan syarat tender.",
      finance: "Biaya tiap proyek dan pos yang melewati RAB.",
      executive: "Satu briefing untuk semua proyek.",
    },
    guard:
      "Dokumen tender dan proyek adalah rahasia perusahaan. Aturannya disepakati sebelum sesi pertama.",
    final: "Dokumen proyek mana yang paling lama dikerjakan tim Anda?",
  },
  "pertambangan-energi": {
    lead: "Kami latih tim site dan kantor pusat memakai AI untuk merekap laporan shift, merapikan dokumen HSE, dan membandingkan penawaran. Urusan keselamatan tetap diputuskan pejabat berwenang.",
    photos: [
      ["Tambang", "Ekskavator memuat material ke truk di tambang terbuka"],
      ["Kelistrikan", "Menara transmisi listrik saat matahari terbenam"],
      ["Energi surya", "Barisan panel surya dilihat dari udara"],
    ],
    highlight: {
      title: "Laporan shift malam selesai",
      text: "3 site, 1 alat perlu dicek",
    },
    story: {
      title: "Alat berhenti jam 2 pagi, kantor pusat baru tahu siangnya.",
      copy: [
        "Laporan shift dikirim lewat chat dan foto, kadang menunggu sinyal. Setelah direkap manual, baru kelihatan produksi turun di mana. Sementara itu laporan HSE dan penawaran suku cadang juga menumpuk.",
        "Merekap laporan site, menyusun SOP dan laporan HSE, dan meringkas untuk manajemen bisa dibantu AI. Pelatihannya bisa onsite di site atau online untuk tim yang tersebar.",
      ],
      caption: "Ilustrasi alur produksi satu shift",
    },
    approach: {
      title: "Bisa jalan di site yang jauh dan sinyalnya terbatas",
      copy: "Tim lapangan tidak duduk di depan laptop. Jadi materinya dibuat untuk ponsel, jadwalnya mengikuti shift, dan setiap dokumen keselamatan dicek pejabat HSE.",
      steps: [
        [
          "Site jauh dari kantor pusat",
          "Trainer datang ke site atau sesi dibuat online, mengikuti pergantian shift. Materinya bisa dibuka lagi di ponsel.",
        ],
        [
          "Keselamatan nomor satu",
          "AI hanya merapikan dan mengelompokkan dokumen. Isinya tetap divalidasi pejabat HSE sebelum dipakai.",
        ],
        [
          "Data banyak, laporan menumpuk",
          "Kita mulai dari satu laporan yang tiap hari disalin ulang. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    uses: {
      "Operasional site": {
        division: "operations",
        kpi: "Jam rekap per shift, dan kendala alat yang ketahuan di shift yang sama.",
        window: {
          title: "Produksi harian",
          sub: "Shift malam",
          badge: "1 perlu dicek",
          chip: "Chat dan foto dari site",
          body: {
            kind: "rows",
            rows: [
              ["Site Utara", "1.240 ton", "Sesuai target"],
              ["Site Timur", "980 ton", "Crusher berhenti", true],
              ["Site Barat", "1.115 ton", "Sesuai target"],
            ],
          },
        },
      },
      HSE: {
        division: "operations",
        kpi: "Temuan yang berulang, dan hari sampai tindakan perbaikan selesai.",
        window: {
          title: "Pola temuan",
          sub: "Triwulan 4",
          badge: "Divalidasi HSE",
          body: {
            kind: "rank",
            rows: [
              ["Jalan licin", 88, "31%"],
              ["APD kurang", 66, "23%"],
              ["Jarak aman", 52, "18%"],
              ["Rambu rusak", 36, "12%"],
            ],
          },
          note: {
            icon: "alert",
            title: "Jalan licin naik lagi",
            text: "Kebanyakan di ruas hauling 4, setelah hujan malam.",
            foot: "Dari 86 laporan inspeksi",
          },
        },
      },
      Maintenance: {
        division: "operations",
        kpi: "Kerusakan yang berulang di unit yang sama, dan inspeksi yang tepat waktu.",
        window: {
          title: "Riwayat unit HD-07",
          sub: "12 bulan",
          badge: "1 pola",
          chip: "Catatan teknisi",
          body: {
            kind: "doc",
            headline: "Pompa hidrolik bermasalah tiga kali",
            lines: [
              ["Seal pompa diganti", "12 Mar"],
              ["Tekanan hidrolik turun", "4 Jul", true],
              ["Seal pompa diganti lagi", "19 Sep", true],
              ["Servis rutin 500 jam", "2 Des"],
            ],
          },
        },
      },
      Procurement: {
        division: "operations",
        kpi: "Hari dari permintaan sampai suku cadang dipesan, dan selisih harga antar vendor.",
        metric: {
          value: "50%",
          text: "lebih singkat waktu membandingkan dan meringkas penawaran di tim pembelian.",
          source: "BCG, 2025",
          url: BCG_PROCUREMENT,
        },
        window: {
          title: "Seal pompa hidrolik",
          sub: "3 vendor",
          badge: "Dicek ke PDF",
          body: {
            kind: "steps",
            rows: [
              ["Vendor A, barang asli", "14 hari", "Rp8,2 jt", true],
              ["Vendor B, barang asli", "5 hari", "Rp8,9 jt", true],
              ["Vendor C, merek lain", "3 hari", "Rp5,1 jt"],
            ],
          },
          note: {
            icon: "search",
            title: "Vendor C bukan barang asli",
            text: "Garansinya 3 bulan, vendor lain 12 bulan.",
            foot: "Sumber: Penawaran C.pdf, halaman 2",
          },
        },
      },
      Finance: {
        division: "finance",
        kpi: "Jam menyusun laporan biaya per site, dan pos yang sudah ada penjelasannya.",
        window: {
          title: "Biaya per ton",
          sub: "Site Timur",
          badge: "Draf",
          body: {
            kind: "report",
            headline: "Solar naik karena jarak angkut",
            bars: [48, 52, 50, 60, 72, 86],
            figures: [
              ["Solar", "+14%", true],
              ["Tenaga kerja", "+2%"],
              ["Suku cadang", "-3%"],
            ],
          },
        },
      },
      "Human Capital": {
        division: "human-capital",
        kpi: "Nilai kuis induksi, dan jam menyiapkan materi untuk karyawan baru.",
        metric: {
          value: "50%",
          text: "lebih cepat tim L&D Workday membuat materi belajar dibanding tools lamanya.",
          source: "Workday, 2026",
          url: "https://blog.workday.com/en-us/workday-built-courses-faster-sana-learn.html",
        },
        window: {
          title: "Induksi site",
          sub: "Kuis singkat",
          badge: "Siap diunggah",
          chip: "SOP keselamatan",
          body: {
            kind: "chat",
            rows: [
              ["Kapan boleh masuk area peledakan?", true],
              [
                "Setelah ada tanda aman dari juru ledak dan jalan dibuka lagi. Menunggu suara berhenti saja belum cukup.",
              ],
            ],
            source: "SOP Peledakan, bagian 4",
          },
        },
      },
    },
    quote: {
      text: "AI is no longer a future concept for BHP. It is increasingly part of how we run our operations. Our focus is on applying it in practical, governed ways that support our teams in achieving safer, more productive and more reliable outcomes.",
      name: "Johan van Jaarsveld",
      role: "Chief Technical Officer, BHP",
      source: "BHP, 30 Januari 2026",
      url: "https://www.bhp.com/news/articles/01/ai-is-improving-performance-across-global-mining-operations",
    },
    returns: [
      {
        value: "15 dari 19",
        text: "perusahaan tambang besar melaporkan hasil finansial dari AI di kuartal ketiga 2026. Kuartal sebelumnya baru empat.",
        source: "McKinsey, lewat Canadian Mining Journal",
        url: MINING_FORUM,
      },
      {
        value: "US$500 juta",
        text: "nilai tambahan yang ADNOC catat dari AI sepanjang 2023.",
        source: "Reuters, 2024",
        url: "https://www.thestar.com.my/tech/tech-news/2024/03/05/adnoc-says-ai-added-500-million-of-extra-value-in-2023",
      },
      {
        value: "3 bulan",
        text: "waktu satu perusahaan tambang mencapai target ROI dari rantai pasok yang dibantu AI.",
        source: "BCG, 2026",
        url: "https://www.bcg.com/publications/2026/the-ai-powered-mining-and-metals-company",
      },
    ],
    divisions: {
      operations:
        "Laporan shift, SOP, riwayat alat, dan penawaran suku cadang.",
      finance: "Biaya per site dan penjelasan selisihnya.",
      "human-capital": "Modul induksi dan pelatihan karyawan site.",
      executive: "Ringkasan produksi semua site.",
      legal: "Izin, kewajiban lapor, dan kontrak vendor.",
    },
    guard:
      "Dokumen keselamatan tidak boleh salah. Jadi batas pemakaian AI-nya ditulis lebih dulu.",
    final: "Laporan site mana yang paling sering telat sampai?",
  },
  "perbankan-keuangan": {
    lead: "Kami latih tim bank, asuransi, dan pembiayaan memakai AI untuk merangkum regulasi, menyusun memo, dan merapikan jawaban ke nasabah. Dimulai dari aturan datanya dulu.",
    photos: [
      ["Jasa keuangan", "Gedung-gedung tinggi di kawasan bisnis, dilihat dari bawah"],
      ["Perbankan", "Nasabah memasukkan PIN di mesin ATM"],
      ["Pembiayaan", "Penandatanganan dokumen pembiayaan"],
    ],
    highlight: {
      title: "Data nasabah sudah disamarkan",
      text: "Memo siap dipakai latihan",
    },
    story: {
      title: "Lisensi AI sudah dibeli, tapi timnya masih ragu memakai.",
      copy: [
        "Takut data nasabah bocor, takut salah kutip aturan. Akhirnya regulasi baru tetap dibaca satu per satu, memo disusun dari nol, dan bahan rapat direksi makin tebal.",
        "Merangkum laporan, membaca regulasi, menyusun template jawaban, dan menulis narasi laporan bisa dibantu AI dengan aman. Karena itu programnya dimulai dari kebijakan data dan tools yang disetujui.",
      ],
      caption: "Ilustrasi dokumen latihan yang sudah disamarkan",
    },
    approach: {
      title: "Aturan datanya dulu, baru latihannya",
      copy: "Data nasabah dilindungi UU PDP dan kebijakan internal. Jadi sebelum kelas pertama, tim IT dan Compliance menyepakati data apa yang boleh dipakai dan di tools mana.",
      steps: [
        [
          "Data nasabah dilindungi",
          "Semua contoh disamarkan lebih dulu. Tidak ada data nasabah asli yang masuk ke latihan.",
        ],
        [
          "Regulasi cepat berubah",
          "Tim berlatih merangkum aturan dari teks resminya. Setiap poin menunjuk ke pasal yang bisa dibuka lagi.",
        ],
        [
          "Lisensi ada, pemakaian belum",
          "Tiap divisi mulai dari satu pekerjaan rutin. Pemakaiannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    uses: {
      "Risk & compliance": {
        division: "legal",
        kpi: "Hari dari aturan terbit sampai unit tahu apa yang harus diubah.",
        window: {
          title: "Aturan baru regulator",
          sub: "Dampak ke unit",
          badge: "Rujuk pasal",
          body: {
            kind: "rows",
            rows: [
              ["Kredit", "Pasal 7", "Ubah formulir", true],
              ["Operasional", "Pasal 12", "Ubah batas", true],
              ["Marketing", "Pasal 19", "Tidak berubah"],
              ["IT", "Pasal 24", "Simpan log", true],
            ],
          },
        },
      },
      "Credit & analisis": {
        division: "finance",
        kpi: "Jam menyusun satu memo, dan angka yang bisa dilacak ke dokumennya.",
        window: {
          title: "Draf memo analisis",
          sub: "Debitur A",
          badge: "Disamarkan",
          chip: "7 dokumen",
          body: {
            kind: "doc",
            headline: "Usaha tumbuh, utang perlu dicek",
            lines: [
              ["Penjualan naik 11% setahun", "Lap. keuangan"],
              ["Rasio utang 0,42", "Neraca"],
              ["Piutang lewat 90 hari naik", "Umur piutang", true],
              ["Agunan dinilai 2025", "Appraisal"],
            ],
          },
        },
      },
      "Customer service": {
        division: "customer-service",
        kpi: "Skor QA antar agen, dan jawaban yang sesuai kebijakan terbaru.",
        metric: {
          value: "30%",
          text: "lebih banyak kasus selesai per jam di tangan agen baru yang dibantu AI.",
          source: "Quarterly Journal of Economics, 2025",
          url: SUPPORT_STUDY,
        },
        window: {
          title: "Kartu tertelan ATM",
          sub: "Template",
          badge: "Disetujui",
          body: {
            kind: "chat",
            rows: [
              ["Kartu saya tertelan mesin ATM, gimana ya?", true],
              [
                "Kartu Bapak/Ibu langsung kami blokir agar aman. Kartu pengganti bisa diambil di cabang mana pun dengan membawa KTP.",
              ],
            ],
            source: "SOP Kartu, tanpa membuka data rekening",
          },
        },
      },
      "Finance & reporting": {
        division: "finance",
        kpi: "Jam dari angka final sampai laporan siap, dan revisi sebelum disetujui.",
        window: {
          title: "Laporan manajemen",
          sub: "November",
          badge: "Draf",
          body: {
            kind: "report",
            headline: "Kredit tumbuh, biaya dana ikut naik",
            bars: [50, 54, 60, 62, 74, 86],
            figures: [
              ["Kredit", "+9%"],
              ["Biaya dana", "+0,4 poin", true],
              ["Laba", "+6%"],
            ],
          },
        },
      },
      "Human Capital": {
        division: "human-capital",
        kpi: "Pertanyaan berulang ke HR, dan jawaban yang rujukan pasalnya benar.",
        metric: {
          value: "94%",
          text: "pertanyaan karyawan IBM dijawab asisten HR. Kasus sensitif tetap ke orang.",
          source: "Fortune, 2024",
          url: IBM_HR,
        },
        window: {
          title: "Pertanyaan ke HR",
          sub: "Minggu ini",
          badge: "4 topik",
          body: {
            kind: "rank",
            rows: [
              ["Cuti", 86, "34%"],
              ["Klaim", 70, "28%"],
              ["Kode etik", 48, "19%"],
              ["Mutasi", 34, "13%"],
            ],
          },
          note: {
            icon: "check",
            title: "Jawaban dari SOP Anda",
            text: "Setiap jawaban menyebut pasalnya, HR tinggal mengecek.",
            foot: "Diuji dengan 50 pertanyaan nyata",
          },
        },
      },
      "Board & direksi": {
        division: "executive",
        kpi: "Halaman yang harus dibaca sebelum rapat, dan keputusan yang selesai di hari itu.",
        metric: {
          value: "26 menit",
          text: "per hari dihemat pegawai pemerintah Inggris yang memakai AI untuk meringkas dan menyusun dokumen.",
          source: "Pemerintah Inggris, 2025",
          url: "https://www.gov.uk/government/news/landmark-government-trial-shows-ai-could-save-civil-servants-nearly-2-weeks-a-year",
        },
        window: {
          title: "Agenda komisaris",
          sub: "18 Desember",
          badge: "2 diputuskan",
          chip: "146 halaman bahan rapat",
          body: {
            kind: "steps",
            rows: [
              ["Kinerja triwulan", "Informasi", "Hal. 8"],
              ["Batas risiko kredit", "Putuskan", "Hal. 52", true],
              ["Anggaran TI 2027", "Putuskan", "Hal. 97", true],
              ["Tindak lanjut audit", "Informasi", "Hal. 121"],
            ],
          },
        },
      },
    },
    quote: {
      text: "We have shown that for $2 billion of expense, we have about $2 billion of benefit. Some we can do in real detail: We did this, we reduced headcount, we saved this time and money. Some you can’t: It just improved service.",
      name: "Jamie Dimon",
      role: "Chairman and CEO, JPMorgan Chase",
      source: "Entrepreneur, Oktober 2025",
      url: JPMORGAN,
    },
    returns: [
      {
        value: "S$1 miliar",
        text: "nilai ekonomi yang DBS catat dari data dan AI sepanjang 2025, dari 430 lebih pemakaian di seluruh bank.",
        source: "DBS, 2026",
        url: "https://www.dbs.com/newsroom/DBS_named_Asias_Best_Digital_Bank_by_Euromoney_recognised_for_its_AI_leadership_and_responsible_innovation",
      },
      {
        value: "~90%",
        text: "pekerjaan manual hilang di satu tool arus kas JPMorgan.",
        source: "Entrepreneur, 2025",
        url: JPMORGAN,
      },
      {
        value: "15%",
        text: "lebih banyak masalah pelanggan selesai per jam setelah agen dibantu AI.",
        source: "Studi 5.172 agen CS, 2025",
        url: SUPPORT_STUDY,
      },
    ],
    divisions: {
      legal: "Regulasi baru, kepatuhan, dan peta data pribadi.",
      finance: "Narasi laporan manajemen dan analisis.",
      "customer-service": "Template jawaban sesuai kebijakan terbaru.",
      executive: "Bahan rapat direksi dan komisaris.",
      "human-capital": "Kebijakan internal dan kode etik.",
    },
    guard:
      "Review keamanan informasi bank memang ketat. Dokumennya kami siapkan dari awal.",
    final: "Pekerjaan mana yang paling banyak menyita waktu tim Anda?",
  },
  "fmcg-fnb-ritel": {
    lead: "Kami latih tim pusat, area, dan outlet memakai AI untuk membuat konten, membaca penjualan, dan menandai stok yang hampir kosong. Pakai data dan produk Anda sendiri.",
    photos: [
      ["Ritel", "Lorong rak produk di supermarket"],
      ["F&B", "Ruang makan kafe dengan dapur terbuka"],
      ["FMCG", "Pipa dan tangki baja di pabrik minuman"],
    ],
    highlight: {
      title: "3 outlet hampir kosong",
      text: "Teh botol, sisa 2 hari",
    },
    story: {
      title: "Di gudang masih banyak, di rak sudah kosong.",
      copy: [
        "Datanya sebenarnya ada, tapi tersebar di laporan tiap outlet dan baru dibaca minggu depannya. Sementara itu tim marketing mengejar konten harian untuk belasan kanal, dan keluhan pelanggan masuk dari mana-mana.",
        "Membaca penjualan per outlet, menandai risiko stok, membuat konten, dan menulis SOP outlet bisa dibantu AI. Itu yang kami latihkan per divisi, dengan data penjualan Anda sendiri.",
      ],
      caption: "Ilustrasi stok rak di satu outlet",
    },
    approach: {
      title: "Dari kantor pusat sampai kepala outlet",
      copy: "Kebutuhan brand manager beda dengan kepala outlet. Jadi latihannya dipisah, dan materi untuk tim outlet bisa dibuka lewat ponsel.",
      steps: [
        [
          "Banyak outlet, banyak laporan",
          "Tim area berlatih membaca laporan yang sudah ada dan menandai outlet yang turun, bukan mengisi format baru.",
        ],
        [
          "Konten dibutuhkan tiap hari",
          "Satu brief dibuat jadi beberapa materi. Semuanya melewati cek brand sebelum tayang.",
        ],
        [
          "Margin tipis, stok harus tepat",
          "Kita mulai dari barang yang paling sering kosong. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    uses: {
      Marketing: {
        division: "marketing",
        kpi: "Materi baru per minggu, dan hari dari brief sampai tayang.",
        metric: {
          value: "90%",
          text: "lebih rendah biaya konten Unilever, sementara jumlahnya 12 kali lipat dibanding 2024.",
          source: "Unilever, 2026",
          url: UNILEVER,
        },
        window: {
          title: "Promo Januari",
          sub: "Satu brief",
          badge: "Cek brand",
          chip: "1 foto produk",
          body: {
            kind: "gallery",
            items: [
              ["Reels", "Segar tiap pagi"],
              ["Marketplace", "Beli 2 lebih hemat"],
              ["Poster toko", "Ada di rak depan"],
            ],
          },
        },
      },
      "Sales & distribusi": {
        division: "sales",
        kpi: "Hari dari minggu berakhir sampai laporan dibaca, dan outlet yang ditindaklanjuti.",
        window: {
          title: "Penjualan per area",
          sub: "Minggu 50",
          badge: "2 turun",
          body: {
            kind: "rows",
            rows: [
              ["Jakarta", "Rp1,8 M", "Naik 6%"],
              ["Bandung", "Rp640 jt", "Turun 9%", true],
              ["Surabaya", "Rp920 jt", "Naik 3%"],
              ["Medan", "Rp410 jt", "Turun 5%", true],
            ],
          },
          note: {
            icon: "search",
            title: "Kenapa Bandung turun?",
            text: "Tiga outlet kehabisan varian lemon sejak Rabu.",
            foot: "Sumber: laporan stok outlet",
          },
        },
      },
      "Supply chain": {
        division: "operations",
        kpi: "Barang kosong per outlet, dan stok yang lama tidak bergerak.",
        window: {
          title: "Hari stok tersisa",
          sub: "Outlet Kemang",
          badge: "2 kritis",
          body: {
            kind: "rank",
            rows: [
              ["Teh botol", 10, "2 hari"],
              ["Susu 1 liter", 18, "4 hari"],
              ["Mi instan", 58, "14 hari"],
              ["Sirup", 96, "61 hari"],
            ],
          },
        },
      },
      "Customer service": {
        division: "customer-service",
        kpi: "Keluhan berulang per bulan, dan penyebab yang sudah ditangani.",
        window: {
          title: "Keluhan bulan ini",
          sub: "Semua kanal",
          badge: "Sampel dicek",
          body: {
            kind: "report",
            headline: "Kemasan bocor naik dua minggu ini",
            bars: [30, 28, 34, 42, 64, 86],
            figures: [
              ["Total", "640"],
              ["Kemasan", "212", true],
              ["Terbanyak", "Bandung"],
            ],
          },
        },
      },
      "Operasional outlet": {
        division: "operations",
        kpi: "Outlet yang menjalankan SOP yang sama, dan waktu kepala outlet mengatur shift.",
        metric: {
          value: "30 menit",
          text: "untuk mengatur kerja satu shift di Walmart. Sebelumnya 90 menit, menurut kepala tokonya.",
          source: "Walmart, 2025",
          url: WALMART,
        },
        window: {
          title: "Buka outlet",
          sub: "SOP versi 2",
          badge: "Sama di semua cabang",
          body: {
            kind: "steps",
            rows: [
              ["Cek suhu chiller", "Crew", "06.30", true],
              ["Isi rak depan", "Crew", "06.45", true],
              ["Hitung kas awal", "Kasir", "07.00", true],
              ["Foto rak ke grup", "Kepala", "07.15"],
            ],
          },
        },
      },
      "Human Capital": {
        division: "human-capital",
        kpi: "Hari dari lowongan dibuka sampai crew mulai kerja, dan crew yang bertahan 3 bulan.",
        metric: {
          value: "17%",
          text: "lebih mungkin bertahan sebulan, kandidat yang wawancara awalnya dilakukan AI. Yang memutuskan tetap rekruter.",
          source: "ERE, studi lapangan PSG, 2025",
          url: "https://www.ere.net/articles/ai-outperformed-human-interviewers-in-a-new-field-study",
        },
        window: {
          title: "Rekrut crew outlet",
          sub: "Rubrik sama",
          badge: "Dinilai manusia",
          body: {
            kind: "scale",
            rows: [
              ["Pemalu", "Ramah", 78],
              ["Perlu diarahkan", "Mandiri", 56],
              ["Baru", "Terlatih", 34],
            ],
          },
          note: {
            icon: "check",
            title: "Tanyakan saat interview",
            text: "Apa yang dilakukan kalau antrean kasir sudah panjang?",
            foot: "Pertanyaan sama untuk semua kandidat",
          },
        },
      },
    },
    quote: {
      text: "For CEOs, the honeymoon phase with AI is officially over. It cannot be a tech experiment anymore; it is a direct lever for your bottom line.",
      name: "Wai-Chan Chan",
      role: "Managing Director, The Consumer Goods Forum",
      source: "BCG & CGF, 24 Juni 2026",
      url: "https://www.bcg.com/press/24june2026-cpg-retail-leaders-ai",
    },
    returns: [
      {
        value: "95%",
        text: "perusahaan ritel dan FMCG dalam survei NVIDIA bilang AI membantu menurunkan biaya tahunannya. 89% bilang pendapatannya ikut naik.",
        source: "NVIDIA, 2026",
        url: NVIDIA_RETAIL,
      },
      {
        value: "54%",
        text: "melihat karyawannya jadi lebih produktif setelah memakai AI.",
        source: "NVIDIA, 2026",
        url: NVIDIA_RETAIL,
      },
      {
        value: "16,5%",
        text: "yang bisa menunjukkan angka hasilnya. Sisanya belum menghitung.",
        source: "Deloitte, 200 eksekutif",
        url: "https://www.deloitte.com/us/en/Industries/consumer/articles/state-of-ai-adoption-in-retail-cpg-executive-survey.html",
      },
    ],
    divisions: {
      marketing: "Konten harian, iklan, dan materi promo dari satu brief.",
      sales: "Penjualan per area dan kunjungan toko.",
      operations: "Stok antar outlet dan SOP cabang.",
      "customer-service": "Keluhan dari semua kanal.",
      "human-capital": "Rekrutmen dan onboarding crew.",
    },
    guard:
      "Data penjualan dan pelanggan adalah modal Anda. Jadi batasnya jelas sejak awal.",
    final: "Outlet atau produk mana yang paling sering bikin pusing?",
  },
};

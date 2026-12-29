import type { SpecialistContent } from "@/lib/biz-specialist";

const PWC =
  "https://www.pwc.com/gx/en/news-room/press-releases/2026/pwc-2026-global-ceo-survey.html";
const SHRM =
  "https://www.shrm.org/executive-network/insights/state-of-ai-hr-2026-5-critical-insights-chros";
const LINKEDIN =
  "https://news.linkedin.com/2025/the-roi-of-ai--new-research-on-how-ai-is-transforming-b2b-sales";
const SALESFORCE_AGENTS =
  "https://www.salesforce.com/news/stories/how-ai-agents-improve-crm-data-accuracy/";
const MORGAN_STANLEY =
  "https://www.morganstanley.com/press-releases/ai-at-morgan-stanley-debrief-launch";
const UNILEVER =
  "https://www.unilever.com/news/news-search/2026/how-unilever-is-creating-demand-systematically-at-scale/";
const KLARNA =
  "https://www.marketingdive.com/news/klarna-gen-ai-openai-cut-marketing-spend-efficiency/717332/";
const BCG_MARKETING =
  "https://www.bcg.com/publications/2026/how-ai-rewrites-cpg-marketing-economics";
const IBM_HR =
  "https://fortune.com/2024/07/12/ibm-chro-ai-chatbot-rollout-strategy-lessons/";
const BCG_PROCUREMENT =
  "https://www.bcg.com/publications/2025/from-buzz-to-bottom-line-cost-reductions-using-genai";
const IBM_SUPPLY = "https://www.ibm.com/case-studies/ibm-supply-chain";
const IBM_IT = "https://www.ibm.com/case-studies/ibm-transformation/ask-it";
const COPILOT_RCT =
  "https://economics.mit.edu/sites/default/files/inline-files/draft_copilot_experiments.pdf";
const COPILOT_ACCENTURE =
  "https://github.blog/news-insights/research/research-quantifying-github-copilots-impact-in-the-enterprise-with-accenture/";
const LEGALON =
  "https://www.artificiallawyer.com/2026/01/12/inhouse-contract-ai-use-accelerating-survey/";
const BLOOMBERG_LAW =
  "https://news.bloomberglaw.com/us-law-week/off-label-ai-uses-can-expand-in-house-teams-reach-beyond-legal";
const SUPPORT_STUDY =
  "https://economics.mit.edu/sites/default/files/2026-11/GenerativeAIatWork_qjae044.pdf";
const BCG_FINANCE_2025 =
  "https://www.bcg.com/publications/2025/how-finance-leaders-can-get-roi-from-ai";
const FPA_TRENDS =
  "https://fpa-trends.com/fp-research/fpa-trends-survey-2025-ambition-execution-how-leading-fpa-teams-turn-insights-impact";
const STANFORD_ACCOUNTING =
  "https://www.gsb.stanford.edu/insights/ai-reshaping-accounting-jobs-doing-boring-stuff";

// Every figure and quote was checked against the linked page on 29 December 2026.
export const specialistContent: Record<string, SpecialistContent> = {
  executive: {
    lead: "Kami latih direksi dan kepala unit memakai AI untuk meringkas laporan, menguji skenario, dan memilih pekerjaan yang dibantu AI lebih dulu. Keputusannya tetap di tangan Anda.",
    story: {
      title: "Rapat jam 9 pagi, bahannya 84 halaman.",
      copy: [
        "Laporan bulanan, notulen rapat lalu, dan lampiran tiap unit baru datang malam sebelumnya. Tidak ada yang sempat membaca semuanya, jadi separuh rapat habis untuk menjelaskan isi laporan.",
        "Meringkas, membandingkan angka, dan menandai apa yang perlu diputuskan bisa dibantu AI. Itu yang kami latihkan, supaya waktu rapat dipakai untuk memutuskan.",
      ],
      group: "Persiapan Rapat Direksi",
      when: "Malam sebelum rapat",
      caption: "Ilustrasi obrolan sebelum rapat direksi",
      chat: [
        [
          "Sekretaris Korporat",
          "19.42",
          "Bahan rapat besok sudah saya kirim. Total 84 halaman.",
        ],
        [
          "Direktur Operasi",
          "20.15",
          "Yang perlu diputuskan besok yang mana ya?",
          true,
        ],
        [
          "Sekretaris Korporat",
          "20.18",
          "Ada di lampiran 3 dan 7. Saya carikan halamannya.",
        ],
        ["Kepala Unit", "20.31", "Lampiran 7 itu masih angka bulan lalu."],
        [
          "Direktur Operasi",
          "20.33",
          "Jadi besok kita pakai angka yang mana?",
          true,
        ],
      ],
    },
    approach: {
      title: "Tiap angka di briefing bisa dicari halaman asalnya",
      copy: "AI bisa salah kutip. Jadi sejak latihan pertama, setiap angka di briefing dicocokkan ke laporan aslinya. Yang tidak ketemu sumbernya tidak ikut masuk ruang rapat.",
      steps: [
        [
          "Pilih satu keputusan rutin",
          "Kita bedah satu rapat yang selalu berulang: bahannya dari mana, siapa yang menyiapkan, dan bagian mana yang paling lama.",
        ],
        [
          "Latihan pakai bahan sendiri",
          "Peserta berlatih dengan laporan dan agenda rapat sendiri, datanya disamarkan. Setiap ringkasan dicocokkan ke dokumen aslinya.",
        ],
        [
          "Pakai di rapat berikutnya",
          "Briefing hasil latihan dipakai di rapat sungguhan dan dicek sekretaris korporat. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      "briefing-eksekutif": {
        kpi: "Jam menyiapkan bahan rapat, dan jumlah halaman yang harus dibaca direksi.",
        metric: {
          value: "26 menit",
          text: "per hari dihemat pegawai pemerintah Inggris yang memakai AI untuk meringkas dan menyusun dokumen.",
          source: "Pemerintah Inggris, 2025",
          url: "https://www.gov.uk/government/news/landmark-government-trial-shows-ai-could-save-civil-servants-nearly-2-weeks-a-year",
        },
        window: {
          title: "Briefing rapat",
          sub: "Desember",
          badge: "1 halaman",
          chip: "84 halaman laporan",
          body: {
            kind: "doc",
            headline: "Dua hal perlu diputuskan hari ini",
            lines: [
              ["Pendapatan naik 6% dari bulan lalu", "Hal. 12"],
              ["Biaya proyek B lewat anggaran", "Hal. 31", true],
              ["Putuskan: tambah kontraktor atau geser jadwal", "Hal. 47"],
              ["Putuskan: perpanjangan sewa gudang", "Hal. 68"],
            ],
          },
        },
      },
      "analisis-skenario": {
        kpi: "Jumlah keputusan besar yang dibahas dengan lebih dari satu skenario.",
        window: {
          title: "Buka cabang baru",
          sub: "Tiga skenario",
          badge: "Asumsi tertulis",
          body: {
            kind: "chart",
            figures: [
              ["Sewa", "+8%"],
              ["Karyawan", "24 orang"],
              ["Balik modal", "26 bulan"],
            ],
          },
          note: {
            icon: "alert",
            title: "Risiko yang belum dihitung",
            text: "Kenaikan upah tahun depan.",
            foot: "Ditandai AI, dicek pemilik angka",
          },
        },
      },
      "prioritas-use-case": {
        kpi: "Jumlah pekerjaan yang sudah punya pemilik, dan yang benar-benar dipakai.",
        metric: {
          value: "56%",
          text: "CEO belum merasakan hasil finansial yang berarti dari AI.",
          source: "PwC CEO Survey, 2026",
          url: PWC,
        },
        window: {
          title: "Peta prioritas",
          sub: "Semua unit",
          badge: "3 dipilih",
          body: {
            kind: "quadrant",
            axes: ["Lebih mudah", "Lebih berdampak"],
            points: [
              ["Laporan bulanan", 74, 80, true],
              ["Jawaban SOP", 58, 62, true],
              ["Review kontrak", 40, 72, true],
              ["Chatbot publik", 18, 46],
              ["Desain undangan", 80, 18],
            ],
          },
        },
      },
      "kebijakan-ai": {
        kpi: "Bagian yang sudah memakai kebijakan AI, dan tools yang sudah disetujui.",
        metric: {
          value: "49%",
          text: "organisasi sudah punya aturan pemakaian AI untuk karyawannya.",
          source: "SHRM, 2026",
          url: SHRM,
        },
        window: {
          title: "Aturan pakai AI",
          sub: "Draf 2",
          badge: "2 perlu dicek",
          body: {
            kind: "rows",
            rows: [
              ["Data publik", "Boleh", "Semua tools"],
              ["Laporan internal", "Boleh", "Tools disetujui"],
              ["Data pelanggan", "Terbatas", "Tunggu Legal", true],
              ["Data gaji", "Dilarang", "Tunggu HR", true],
            ],
          },
        },
      },
      "rapat-direksi": {
        kpi: "Waktu sampai notulen dibagikan, dan tindak lanjut yang selesai tepat waktu.",
        metric: {
          value: "30 menit",
          text: "per rapat dihemat seorang penasihat keuangan setelah catatannya dibantu AI.",
          source: "Morgan Stanley, 2024",
          url: MORGAN_STANLEY,
        },
        window: {
          title: "Tindak lanjut rapat",
          sub: "12 Desember",
          badge: "2 dari 5 selesai",
          body: {
            kind: "steps",
            rows: [
              ["Kirim notulen final", "Rina", "12 Des", true],
              ["Hitung ulang biaya proyek B", "Bayu", "15 Des", true],
              ["Tawar ulang sewa gudang", "Maya", "18 Des"],
              ["Draf kebijakan AI", "Legal", "20 Des"],
              ["Laporan ke Komisaris", "Rina", "23 Des"],
            ],
          },
        },
      },
    },
    quote: {
      text: "A small group of companies are already turning AI into measurable financial returns, while many others are still struggling to move beyond pilots.",
      name: "Mohamed Kande",
      role: "Global Chairman, PwC",
      source: "PwC, 19 Januari 2026",
      url: PWC,
    },
    returns: [
      {
        value: "12%",
        text: "CEO bilang AI sudah menekan biaya sekaligus menaikkan pendapatan. Mereka 2 sampai 3 kali lebih sering memakai AI secara luas, bukan cuma uji coba.",
        source: "PwC, 4.454 CEO, 2026",
        url: PWC,
      },
      {
        value: "3x",
        text: "lebih sering dapat hasil finansial kalau aturan dan fondasi AI-nya sudah kuat.",
        source: "PwC, 2026",
        url: PWC,
      },
      {
        value: "~4 poin",
        text: "persentase lebih tinggi margin laba perusahaan yang memakai AI secara luas.",
        source: "Analisis PwC, 2026",
        url: PWC,
      },
    ],
    roi: {
      hours: "Waktu membaca laporan dan menyiapkan rapat, per orang",
      people: 8,
      hoursValue: 16,
      salary: 40,
    },
    industries: {
      copy: "Keputusan direksi kontraktor beda dengan direksi bank, jadi bahan latihannya juga beda.",
      tiles: {
        "konstruksi-infrastruktur":
          "Laporan kemajuan semua proyek diringkas jadi satu halaman: mana yang telat dan kenapa.",
        "perbankan-keuangan":
          "Laporan risiko dan kinerja cabang diringkas, lengkap dengan halaman sumbernya.",
        "pertambangan-energi":
          "Laporan produksi tiap site dibandingkan dalam satu briefing sebelum rapat operasi.",
      },
    },
    final: "Rapat mana yang bahannya paling lama disiapkan?",
  },
  sales: {
    lead: "Kami latih tim sales memakai AI untuk riset akun, menulis pesan pertama, menyusun proposal, dan merapikan catatan ke CRM. Yang bicara ke klien tetap tim Anda.",
    story: {
      title: "Meeting selesai jam 4, CRM masih kosong jam 9.",
      copy: [
        "Seharian bertemu klien, malamnya masih harus menulis notulen, mengisi CRM, dan menyusun proposal dari nol. Yang tidak sempat dicatat akhirnya lupa, lalu manajer bertanya status deal lewat chat.",
        "Riset, notulen, dan draf proposal bisa dibantu AI. Itu yang kami latihkan ke tim Anda, supaya waktunya kembali untuk bertemu klien.",
      ],
      group: "Tim Sales",
      when: "Senin malam",
      caption: "Ilustrasi obrolan sebelum rapat pipeline",
      chat: [
        [
          "Sales Manager",
          "20.10",
          "Besok rapat pipeline ya. Status Pelanggan A gimana?",
          true,
        ],
        [
          "Account Executive",
          "20.24",
          "Tadi sudah meeting. Belum sempat isi CRM.",
        ],
        ["Sales Manager", "20.25", "Mereka minta apa aja?", true],
        [
          "Account Executive",
          "20.31",
          "Minta proposal hari Rabu. Detailnya ada di catatan saya, difoto dulu ya.",
        ],
        [
          "Business Development",
          "20.40",
          "Template proposal terbaru yang mana?",
        ],
      ],
    },
    approach: {
      title: "Klien tanya datanya dari mana, sales Anda bisa jawab",
      copy: "AI kadang mengarang soal perusahaan orang. Jadi sejak latihan pertama, setiap fakta di brief akun harus punya tautan sumber, dan tidak ada pesan yang terkirim tanpa dibaca sales.",
      steps: [
        [
          "Pilih satu pekerjaan",
          "Kita bedah satu pekerjaan yang paling menyita waktu jualan: riset akun, proposal, atau isi CRM.",
        ],
        [
          "Latihan pakai akun sendiri",
          "Tim berlatih dengan akun yang sedang dikejar, bukan contoh fiktif. Faktanya dicek ke sumber sebelum dipakai.",
        ],
        [
          "Pakai di meeting berikutnya",
          "Brief dan draf pesan langsung dipakai ke klien, setelah diedit sales. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      "riset-akun": {
        kpi: "Menit riset per akun, dan meeting yang didahului brief.",
        metric: {
          value: "1,5 jam",
          text: "lebih per minggu dihemat 38% sales yang memakai AI untuk riset akun.",
          source: "LinkedIn, 2025",
          url: LINKEDIN,
        },
        window: {
          title: "Brief akun",
          sub: "Pelanggan A",
          badge: "4 sumber",
          body: {
            kind: "doc",
            headline: "Buka 12 gerai baru tahun depan",
            lines: [
              ["Direktur Operasi baru sejak Oktober", "Berita"],
              ["Biaya logistik naik dua tahun beruntun", "Lap. tahunan"],
              ["Lowongan 40 kepala gerai", "Situs karier"],
              ["Anggaran pelatihan", "Belum ada", true],
            ],
          },
        },
      },
      outreach: {
        kpi: "Balasan per 100 pesan, dan waktu menulis satu pesan.",
        metric: {
          value: "28%",
          text: "rata-rata kenaikan balasan di kalangan sales yang responsnya membaik setelah memakai AI.",
          source: "LinkedIn, 2025",
          url: LINKEDIN,
        },
        window: {
          title: "Pesan pertama",
          sub: "WhatsApp",
          badge: "Draf",
          body: {
            kind: "chat",
            rows: [
              ["Buat pesan untuk Direktur Operasi Pelanggan A.", true],
              [
                "Selamat pagi, Pak. Saya baca Pelanggan A akan membuka 12 gerai tahun depan. Boleh saya tanya cara tim menyiapkan kepala gerainya?",
              ],
            ],
            source: "Belum dikirim, menunggu diedit sales",
          },
        },
      },
      proposal: {
        kpi: "Hari dari meeting sampai proposal terkirim, dan revisi per proposal.",
        metric: {
          value: "60%",
          text: "waktu sales habis untuk pekerjaan selain jualan, seperti isi CRM dan riset akun.",
          source: "Salesforce, 2026",
          url: SALESFORCE_AGENTS,
        },
        window: {
          title: "Proposal",
          sub: "Pelanggan A",
          badge: "1 perlu dicek",
          chip: "Catatan meeting",
          body: {
            kind: "steps",
            rows: [
              ["Masalah klien", "Notulen", "Hal. 2", true],
              ["Solusi dan cakupan", "Katalog", "Hal. 4", true],
              ["Jadwal kerja", "Notulen", "Hal. 6", true],
              ["Harga", "Price list", "Hal. 7"],
            ],
          },
        },
      },
      "notulen-crm": {
        kpi: "Meeting yang tercatat di CRM pada hari yang sama.",
        metric: {
          value: "30 menit",
          text: "per meeting dihemat seorang penasihat keuangan setelah catatannya dibantu AI.",
          source: "Morgan Stanley, 2024",
          url: MORGAN_STANLEY,
        },
        window: {
          title: "Update CRM",
          sub: "Meeting 15.00",
          badge: "Dari catatan",
          body: {
            kind: "rows",
            rows: [
              ["Tahap", "Proposal", "Terisi"],
              ["Nilai deal", "Rp240 jt", "Terisi"],
              ["Langkah berikutnya", "Rabu", "Terisi"],
              ["Pengambil keputusan", "?", "Tanya klien", true],
            ],
          },
        },
      },
      "review-pipeline": {
        kpi: "Deal tanpa langkah berikutnya, dan selisih forecast dengan hasil akhir.",
        metric: {
          value: "63%",
          text: "pengguna agen AI Salesforce merasa data CRM-nya lebih akurat dan lengkap.",
          source: "Salesforce, 2026",
          url: SALESFORCE_AGENTS,
        },
        window: {
          title: "Pipeline minggu ini",
          sub: "18 deal",
          badge: "3 macet",
          body: {
            kind: "rows",
            rows: [
              ["Pelanggan A", "Rp240 jt", "Jalan"],
              ["Pelanggan B", "Rp180 jt", "Diam 21 hari", true],
              ["Pelanggan C", "Rp95 jt", "Tanpa jadwal", true],
              ["Pelanggan D", "Rp310 jt", "Jalan"],
            ],
          },
          note: {
            icon: "search",
            title: "Kenapa Pelanggan B diam?",
            text: "Terakhir mereka minta contoh hasil kerja, belum dikirim.",
            foot: "Sumber: catatan meeting 24 November",
          },
        },
      },
    },
    quote: {
      text: "It’s saving me about half an hour per meeting just by handling all the notetaking. This has really freed up my time to concentrate on making decisions during client meetings.",
      name: "Don Whitehead",
      role: "Financial Advisor, Morgan Stanley",
      source: "Morgan Stanley, 26 Juni 2024",
      url: MORGAN_STANLEY,
    },
    returns: [
      {
        value: "1 minggu",
        text: "lebih singkat rata-rata siklus penjualan, menurut 69% sales yang memakai AI. Yang memakainya tiap hari dua kali lebih mungkin melewati target.",
        source: "LinkedIn, 2025",
        url: LINKEDIN,
      },
      {
        value: "26%",
        text: "lebih tinggi win rate saat sales memakai AI untuk membaca kondisi deal.",
        source: "Gong Labs, 1 juta+ deal",
        url: "https://www.gong.io/blog/we-measured-the-roi-of-ai-in-sales-heres-how-it-really-impacts-your-deals",
      },
      {
        value: "6 jam",
        text: "per minggu kembali ke tiap sales dari pekerjaan administrasi.",
        source: "Salesforce, 2026",
        url: SALESFORCE_AGENTS,
      },
    ],
    roi: {
      hours: "Waktu untuk riset, notulen, dan isi CRM, per orang",
      people: 10,
      hoursValue: 30,
      salary: 10,
    },
    industries: {
      copy: "Cara jualan ke toko tidak sama dengan jualan ke bank, jadi bahan latihannya juga beda.",
      tiles: {
        "fmcg-fnb-ritel":
          "Catatan kunjungan toko dirapikan jadi laporan, lengkap dengan toko yang perlu didatangi lagi.",
        "perbankan-keuangan":
          "Profil calon nasabah korporat diringkas dari laporan tahunan sebelum kunjungan.",
        "konstruksi-infrastruktur":
          "Dokumen tender dibaca lebih dulu, lalu syaratnya jadi daftar yang harus disiapkan.",
      },
    },
    final: "Pekerjaan mana yang paling menyita waktu jualan tim Anda?",
  },
  marketing: {
    lead: "Kami latih tim marketing memakai AI untuk membuat iklan, video pendek, dan konten dari satu brief. Gayanya mengikuti brand Anda, dan tidak ada yang tayang tanpa dicek.",
    story: {
      title: "Tanggal 20, kalender kontennya masih bolong.",
      copy: [
        "Bukan karena timnya kurang ide. Satu materi harus antre desainer, menunggu jadwal foto, lalu direvisi karena bahasanya kurang pas dengan brand. Iklan yang sama akhirnya tayang terlalu lama.",
        "Membuat variasi, menulis caption, dan menyiapkan storyboard bisa dibantu AI. Itu yang kami latihkan, supaya tim punya waktu untuk memilih ide yang bagus.",
      ],
      group: "Tim Konten",
      when: "Tanggal 20",
      caption: "Ilustrasi obrolan tim konten",
      chat: [
        [
          "Brand Manager",
          "16.05",
          "Konten minggu depan sudah siap? Di kalender masih kosong tiga.",
          true,
        ],
        ["Social Media", "16.12", "Caption sudah, desainnya masih antre."],
        ["Desainer", "16.20", "Masih ada 9 permintaan sebelum ini."],
        [
          "Performance",
          "16.24",
          "Iklan yang lama sudah mulai mahal. Butuh versi baru minggu ini.",
        ],
        [
          "Brand Manager",
          "16.31",
          "Foto produknya bisa pakai yang lama dulu?",
          true,
        ],
      ],
    },
    approach: {
      title: "Dibuat lebih cepat, tetap terdengar seperti brand Anda",
      copy: "AI gampang menulis dengan gaya yang sama untuk semua orang. Jadi latihan dimulai dari brand voice Anda, lalu setiap materi melewati cek brand, klaim, dan lisensi sebelum tayang.",
      steps: [
        [
          "Pilih satu jenis materi",
          "Kita bedah satu materi yang paling sering ditunggu: dari brief sampai tayang, macetnya di bagian mana.",
        ],
        [
          "Latihan pakai brief sendiri",
          "Tim berlatih dengan brief, foto produk, dan contoh konten terbaik milik brand Anda.",
        ],
        [
          "Tayangkan, lalu bandingkan",
          "Hasil latihan tayang setelah lolos cek brand. Angkanya dibandingkan dengan materi lama dan dilaporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      "iklan-digital": {
        kpi: "Variasi iklan baru per minggu, dan biaya per hasil dibanding iklan lama.",
        metric: {
          value: "3x",
          text: "ROI kampanye satu perusahaan hiburan setelah waktu tayang dan ukurnya dipangkas 90%.",
          source: "BCG, 2026",
          url: BCG_MARKETING,
        },
        window: {
          title: "Variasi iklan",
          sub: "Meta",
          badge: "Siap diuji",
          chip: "Satu brief",
          body: {
            kind: "gallery",
            items: [
              ["A", "Segar tiap pagi"],
              ["B", "Tanpa gula tambahan"],
              ["C", "Beli 2 lebih hemat"],
            ],
          },
        },
      },
      "video-pendek": {
        kpi: "Hari dari brief sampai tayang, dan video yang dibuat sendiri tanpa vendor.",
        metric: {
          value: "3 jam",
          text: "untuk membuat video yang dulu butuh tiga minggu di Unilever.",
          source: "Unilever, 2026",
          url: UNILEVER,
        },
        window: {
          title: "Storyboard",
          sub: "Reels 15 detik",
          badge: "4 adegan",
          body: {
            kind: "gallery",
            play: true,
            items: [
              ["0.00", "Buka kulkas"],
              ["0.04", "Tuang ke gelas"],
              ["0.09", "Tegukan pertama"],
              ["0.13", "Logo dan ajakan"],
            ],
          },
        },
      },
      "social-media": {
        kpi: "Jumlah post terjadwal, dan jam kerja per post.",
        metric: {
          value: "12x",
          text: "lebih banyak konten dibuat Unilever dibanding 2024.",
          source: "Unilever, 2026",
          url: UNILEVER,
        },
        window: {
          title: "Kalender konten",
          sub: "Januari",
          badge: "14 post",
          body: {
            kind: "calendar",
            posts: {
              2: "a",
              4: "b",
              6: "a",
              8: "c",
              10: "b",
              12: "a",
              14: "b",
              16: "a",
              18: "c",
              20: "b",
              22: "a",
              24: "b",
              26: "a",
              28: "c",
            },
            legend: ["Edukasi", "Produk", "Promo"],
          },
        },
      },
      "desain-foto-produk": {
        kpi: "Hari menunggu foto atau desain, dan materi yang lolos di revisi pertama.",
        metric: {
          value: "7 hari",
          text: "untuk menyiapkan gambar kampanye Klarna. Sebelumnya 6 minggu.",
          source: "Marketing Dive, 2024",
          url: KLARNA,
        },
        window: {
          title: "Foto produk",
          sub: "Katalog",
          badge: "Bentuk sesuai asli",
          chip: "1 foto asli",
          body: {
            kind: "gallery",
            items: [
              ["Dapur", "Marketplace"],
              ["Studio", "Katalog"],
              ["Taman", "Instagram"],
            ],
          },
        },
      },
      "copywriting-brand-voice": {
        kpi: "Revisi per naskah, dan naskah yang langsung lolos cek brand.",
        metric: {
          value: "80%",
          text: "copywriting Klarna sudah dibantu AI, lewat asisten yang mereka buat sendiri.",
          source: "Marketing Dive, 2024",
          url: KLARNA,
        },
        window: {
          title: "Brand voice kit",
          sub: "Versi 1",
          badge: "Disetujui brand",
          body: {
            kind: "scale",
            rows: [
              ["Formal", "Santai", 68],
              ["Teknis", "Sederhana", 80],
              ["Tenang", "Berani", 42],
            ],
          },
          note: {
            icon: "check",
            title: "Pakai: “lebih segar”",
            text: "Hindari: “terbaik di Indonesia”, klaimnya belum ada bukti.",
            foot: "Diambil dari 20 konten terbaik Anda",
          },
        },
      },
      "riset-audiens": {
        kpi: "Waktu menyiapkan riset, dan klaim yang sumbernya bisa dibuka.",
        metric: {
          value: "90%+",
          text: "akurasi brief buatan AI setelah cara kerja marketer terbaiknya ditulis. Awalnya cuma 50%.",
          source: "BCG, 2026",
          url: BCG_MARKETING,
        },
        window: {
          title: "Peta kompetitor",
          sub: "Minuman siap saji",
          badge: "12 sumber",
          body: {
            kind: "quadrant",
            axes: ["Lebih mahal", "Lebih sehat"],
            points: [
              ["Brand Anda", 52, 76, true],
              ["Kompetitor A", 78, 58],
              ["Kompetitor B", 28, 30],
              ["Kompetitor C", 68, 16],
            ],
          },
        },
      },
    },
    quote: {
      text: "We’re not doing anything new with AI. Nothing new. The only thing we’re doing is that we’re doing it faster and at a lower cost.",
      name: "David Sandström",
      role: "Chief Marketing Officer, Klarna",
      source: "Digiday, 31 Mei 2024",
      url: "https://digiday.com/marketing/how-klarna-is-using-ai-for-cost-savings-changing-extremely-frustrating-creative-processes",
    },
    returns: [
      {
        value: "90%",
        text: "lebih rendah biaya konten Unilever, sementara jumlah kontennya 12 kali lipat dibanding 2024.",
        source: "Unilever, 2026",
        url: UNILEVER,
      },
      {
        value: "30-50%",
        text: "lebih rendah biaya produksi konten marketing Mondelez.",
        source: "Reuters, 2025",
        url: "https://www.yahoo.com/news/articles/oreo-maker-mondelez-generative-ai-191729753.html",
      },
      {
        value: "US$10 juta",
        text: "hemat biaya marketing Klarna per tahun yang berasal dari AI.",
        source: "Marketing Dive, 2024",
        url: KLARNA,
      },
    ],
    roi: {
      hours: "Waktu untuk membuat variasi, caption, dan revisi, per orang",
      people: 6,
      hoursValue: 40,
      salary: 9,
    },
    industries: {
      copy: "Iklan minuman tidak sama aturannya dengan iklan bank, jadi bahan latihannya juga beda.",
      tiles: {
        "fmcg-fnb-ritel":
          "Satu foto produk dibuat jadi materi promo untuk marketplace, Reels, dan poster toko.",
        "perbankan-keuangan":
          "Konten edukasi keuangan ditulis dengan bahasa mudah dan tetap melewati cek compliance.",
        "konstruksi-infrastruktur":
          "Dokumentasi proyek diolah jadi konten perusahaan dan bahan rilis media.",
      },
    },
    final: "Materi mana yang paling sering bikin tim Anda menunggu?",
  },
  "human-capital": {
    lead: "Kami latih tim HR memakai AI untuk menyiapkan rekrutmen, menjawab pertanyaan kebijakan, dan membuat materi belajar. Keputusan soal orang tetap di tangan manusia.",
    story: {
      title: "“Sisa cuti saya berapa ya?” Sudah 14 kali hari ini.",
      copy: [
        "Jawabannya sebenarnya ada di SOP. Tapi karyawan lebih cepat bertanya lewat chat, dan tim HR menjawab satu per satu. Lowongan yang harus dibuka minggu ini akhirnya mundur lagi.",
        "Menjawab dari SOP, menyusun JD, dan merangkum survei bisa dibantu AI. Itu yang kami latihkan, supaya waktunya kembali untuk bicara dengan orang.",
      ],
      group: "HR Helpdesk",
      when: "Selasa siang",
      caption: "Ilustrasi obrolan karyawan dengan HR",
      chat: [
        ["Karyawan", "13.02", "Klaim kacamata maksimal berapa ya?"],
        [
          "HR Ops",
          "13.09",
          "Rp1,5 juta per tahun. Ada di SOP halaman 22.",
          true,
        ],
        ["Karyawan", "13.10", "Kalau cuti melahirkan suami berapa hari?"],
        [
          "Hiring Manager",
          "13.14",
          "JD untuk supervisor gudang sudah jadi belum? Butuh minggu ini.",
        ],
        [
          "HR Ops",
          "13.15",
          "Belum sempat, masih jawab pertanyaan masuk.",
          true,
        ],
      ],
    },
    approach: {
      title: "Setiap jawaban menunjuk ke pasal di SOP Anda",
      copy: "AI bisa mengarang aturan yang tidak pernah ada. Jadi sejak latihan pertama, jawaban tanpa rujukan pasal dianggap salah, dan penilaian kandidat selalu diputuskan orang.",
      steps: [
        [
          "Pilih satu pekerjaan berulang",
          "Kita bedah satu pekerjaan yang datang tiap hari: pertanyaan kebijakan, JD, atau laporan mingguan.",
        ],
        [
          "Latihan pakai SOP sendiri",
          "Tim berlatih dengan SOP, lowongan, dan survei milik perusahaan. Data karyawannya disamarkan.",
        ],
        [
          "Pakai, lalu bantu divisi lain",
          "Hasilnya dipakai di HR lebih dulu dan dicek penanggung jawabnya. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      rekrutmen: {
        kpi: "Hari dari permintaan sampai lowongan tayang, dan kandidat yang dinilai dengan rubrik yang sama.",
        metric: {
          value: "17%",
          text: "lebih mungkin bertahan sebulan, kandidat yang wawancara awalnya dilakukan AI. Yang memutuskan tetap rekruter.",
          source: "ERE, studi lapangan PSG, 2025",
          url: "https://www.ere.net/articles/ai-outperformed-human-interviewers-in-a-new-field-study",
        },
        window: {
          title: "Rubrik supervisor gudang",
          sub: "Kandidat A",
          badge: "Dinilai manusia",
          body: {
            kind: "rank",
            rows: [
              ["Pengalaman", 80, "4/5"],
              ["Pimpin tim", 60, "3/5"],
              ["Keselamatan", 100, "5/5"],
              ["Excel", 40, "2/5"],
            ],
          },
          note: {
            icon: "search",
            title: "Tanyakan saat interview",
            text: "Ceritakan saat stok fisik tidak cocok dengan catatan.",
            foot: "Pertanyaan sama untuk semua kandidat",
          },
        },
      },
      onboarding: {
        kpi: "Jam menyiapkan materi per karyawan baru, dan nilai kuis minggu pertama.",
        window: {
          title: "Onboarding",
          sub: "Minggu pertama",
          badge: "Siap diunggah",
          body: {
            kind: "steps",
            rows: [
              ["Kenalan dengan tim", "Atasan", "Hari 1", true],
              ["Aturan kerja dan cuti", "HR", "Hari 1", true],
              ["Cara pakai sistem", "IT", "Hari 2", true],
              ["Tugas pertama", "Buddy", "Hari 3"],
              ["Kuis singkat", "LMS", "Hari 5"],
            ],
          },
        },
      },
      "asisten-kebijakan": {
        kpi: "Pertanyaan berulang yang masuk ke HR, dan jawaban yang rujukannya benar.",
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
              ["Klaim kacamata maksimal berapa?", true],
              [
                "Rp1,5 juta per tahun untuk karyawan tetap. Lampirkan kuitansi dan resep dokter.",
              ],
            ],
            source: "SOP Kesehatan, pasal 4 ayat 2",
          },
        },
      },
      learning: {
        kpi: "Selisih nilai sebelum dan sesudah pelatihan, dan waktu membuat satu modul.",
        metric: {
          value: "50%",
          text: "lebih cepat tim L&D Workday membuat materi belajar dibanding tools lamanya.",
          source: "Workday, 2026",
          url: "https://blog.workday.com/en-us/workday-built-courses-faster-sana-learn.html",
        },
        window: {
          title: "Modul K3 dasar",
          sub: "24 peserta",
          badge: "Naik 31 poin",
          chip: "SOP dan rekaman sesi",
          body: {
            kind: "report",
            headline: "Nilai naik di semua bagian",
            bars: [38, 46, 44, 78, 84, 88],
            figures: [
              ["Sebelum", "52"],
              ["Sesudah", "83"],
              ["Perlu ulang", "3 orang", true],
            ],
          },
        },
      },
      "laporan-hr": {
        kpi: "Hari dari survei ditutup sampai laporan jadi, dan komentar yang ikut terbaca.",
        window: {
          title: "Survei karyawan",
          sub: "1.240 komentar",
          badge: "4 tema",
          body: {
            kind: "rank",
            rows: [
              ["Beban kerja", 90, "38%"],
              ["Jenjang karier", 66, "27%"],
              ["Fasilitas", 44, "18%"],
              ["Komunikasi", 40, "17%"],
            ],
          },
          note: {
            icon: "check",
            title: "Sampel dicek manual",
            text: "20 komentar per tema dibaca ulang, 2 dipindahkan.",
            foot: "Nama karyawan tidak ditampilkan",
          },
        },
      },
      "kpi-kinerja": {
        kpi: "Jabatan yang KPI-nya sudah terukur, dan yang sudah disetujui atasan.",
        window: {
          title: "Kamus KPI",
          sub: "Supervisor gudang",
          badge: "1 perlu diperjelas",
          body: {
            kind: "rows",
            rows: [
              ["Akurasi stok", "98%", "Terukur"],
              ["Pengiriman tepat", "95%", "Terukur"],
              ["Kecelakaan kerja", "0", "Terukur"],
              ["Kerja sama tim", "?", "Kurang jelas", true],
            ],
          },
        },
      },
    },
    quote: {
      text: "Where we as CPOs can get the biggest bang for the buck is figuring out how we can put AI, technology and automation into enterprise workflows.",
      name: "Nickle LaMoreaux",
      role: "Chief Human Resources Officer, IBM",
      source: "HRM Asia, 21 April 2026",
      url: "https://hrmasia.com/ibm-chro-focus-on-ai-productivity-at-your-own-risk/",
    },
    returns: [
      {
        value: "40%",
        text: "lebih kecil anggaran operasional HR IBM setelah pertanyaan dan tugas rutinnya ditangani asisten AI.",
        source: "Fortune, 2024",
        url: IBM_HR,
      },
      {
        value: "87%",
        text: "praktisi HR yang memakai AI merasa kerjanya lebih efisien.",
        source: "SHRM, 2026",
        url: SHRM,
      },
      {
        value: "56%",
        text: "tim HR belum mengukur hasil AI-nya secara resmi.",
        source: "SHRM, 2026",
        url: SHRM,
      },
    ],
    roi: {
      hours:
        "Waktu menjawab pertanyaan berulang dan menulis dokumen, per orang",
      people: 6,
      hoursValue: 30,
      salary: 10,
    },
    industries: {
      copy: "Merekrut mandor tidak sama dengan merekrut teller, jadi bahan latihannya juga beda.",
      tiles: {
        "konstruksi-infrastruktur":
          "Sertifikat dan kontrak tenaga proyek direkap, lengkap dengan yang hampir habis masa berlakunya.",
        "pertambangan-energi":
          "Materi keselamatan kerja dibuat jadi modul singkat untuk pekerja di site.",
        "perbankan-keuangan":
          "Aturan internal dan kode etik dijadikan bahan belajar dengan kuis untuk karyawan baru.",
      },
    },
    final: "Pertanyaan mana yang paling sering masuk ke tim HR Anda?",
  },
  finance: {
    grounded: true,
    lead: "Kami latih tim finance Anda memakai AI untuk menyusun laporan direksi, menjelaskan biaya yang meleset dari anggaran, dan merapikan tutup buku. Angkanya tetap dicek tim Anda.",
    story: {
      title: "Jam 9 malam, laporannya masih direvisi.",
      copy: [
        "Bukan karena timnya lambat. Sore tadi ada jurnal baru masuk, jadi angka di slide harus disalin ulang dari Excel. Sementara itu direksi menunggu jawaban kenapa biaya bulan ini naik.",
        "Bagian menyalin, membandingkan, dan menulis draf seperti ini bisa dibantu AI. Itu yang kami latihkan ke tim Anda, supaya waktunya kembali untuk mengecek angka dan mengambil keputusan.",
      ],
      group: "Grup Finance",
      when: "Tanggal 5",
      caption: "Ilustrasi obrolan saat tutup buku",
      chat: [
        [
          "Finance Manager",
          "20.47",
          "Direksi tanya kenapa biaya logistik naik. Besok jam 9 harus ada jawabannya ya.",
          true,
        ],
        ["FP&A", "20.52", "Siap, saya cari dulu di buku besar."],
        ["Accounting", "21.03", "Angka di slide 7 kok beda sama Excel?"],
        [
          "FP&A",
          "21.04",
          "Itu masih versi Kamis. Tadi sore ada jurnal baru masuk.",
        ],
        [
          "Accounting",
          "21.06",
          "Jadi yang dipakai file mana? FINAL atau FINAL_rev3?",
        ],
      ],
    },
    approach: {
      title: "Ditanya angkanya dari mana, tim Anda bisa jawab",
      copy: "AI bisa salah kutip angka. Jadi sejak latihan pertama, tim Anda dibiasakan mengecek balik ke file sumber. Angka yang tidak ketemu asalnya tidak masuk laporan.",
      steps: [
        [
          "Pilih satu pekerjaan",
          "Kita bedah satu pekerjaan yang paling menyita waktu: datanya dari mana, siapa yang mengerjakan, dan macetnya di bagian mana.",
        ],
        [
          "Latihan pakai file sendiri",
          "Tim berlatih dengan file dan format laporan yang biasa dipakai, datanya disamarkan. Setiap angka dari AI dicocokkan ke sel asalnya.",
        ],
        [
          "Pakai di tutup buku berikutnya",
          "Hasil latihan dipakai di pekerjaan sungguhan dan dicek penanggung jawabnya. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      "laporan-bulanan": {
        kpi: "Jam kerja dari buku ditutup sampai slide siap.",
        metric: {
          value: "46%",
          text: "waktu tim FP&A habis untuk mengumpulkan dan mengecek data, bukan menganalisisnya.",
          source: "FP&A Trends Survey 2025",
          url: FPA_TRENDS,
        },
        window: {
          title: "Laporan direksi",
          sub: "November",
          badge: "Draf",
          chip: "4 file Excel",
          body: {
            kind: "report",
            headline: "Laba naik, biaya logistik perlu dibahas",
            bars: [46, 58, 52, 70, 64, 88],
            figures: [
              ["Pendapatan", "Rp12,4 M"],
              ["Logistik", "Rp1,9 M", true],
              ["Laba usaha", "Rp2,1 M"],
            ],
          },
        },
      },
      varians: {
        kpi: "Waktu menjawab pertanyaan direksi, dan jumlah pos yang sudah ada penjelasannya.",
        metric: {
          value: "12%",
          text: "lebih rinci buku besar perusahaan yang memakai AI untuk pembukuan.",
          source: "Stanford & MIT, 2025",
          url: STANFORD_ACCOUNTING,
        },
        window: {
          title: "Selisih anggaran",
          sub: "Terbesar dulu",
          badge: "4 pos",
          body: {
            kind: "rank",
            rows: [
              ["Logistik", 92, "+18%"],
              ["Listrik", 50, "+9%"],
              ["Lembur", 34, "+6%"],
              ["Perjalanan", 18, "+3%"],
            ],
          },
          note: {
            icon: "search",
            title: "Kenapa logistik naik?",
            text: "Ada dua pengiriman darurat di minggu ketiga.",
            foot: "Sumber: Biaya.xlsx, sel F24",
          },
        },
      },
      closing: {
        kpi: "Jumlah hari tutup buku, dan langkah yang masih bergantung pada satu orang.",
        metric: {
          value: "7,5 hari",
          text: "lebih cepat laporan bulanan selesai di tangan akuntan yang memakai AI.",
          source: "Stanford & MIT, 2025",
          url: STANFORD_ACCOUNTING,
        },
        window: {
          title: "Tutup buku",
          sub: "November",
          badge: "3 dari 5 selesai",
          body: {
            kind: "steps",
            rows: [
              ["Rekonsiliasi bank", "Dina", "H+1", true],
              ["Jurnal penyesuaian", "Raka", "H+2", true],
              ["Cek persediaan", "Dina", "H+3", true],
              ["Review controller", "Sari", "H+4"],
              ["Laporan final", "Sari", "H+5"],
            ],
          },
        },
      },
      "ap-ar": {
        kpi: "Jam rekonsiliasi per bulan, selisih yang belum terjelaskan, dan umur piutang.",
        metric: {
          value: "20 menit",
          text: "dihemat per akun saat tim treasury Microsoft mencocokkan piutang dengan Copilot.",
          source: "CFO Dive, 2024",
          url: "https://www.cfodive.com/news/microsoft-finance-copilot-generativeai-software/727176/",
        },
        window: {
          title: "Piutang",
          sub: "Bank vs buku",
          badge: "1 perlu dicek",
          body: {
            kind: "rows",
            rows: [
              ["Pelanggan A", "Rp84 jt", "Cocok"],
              ["Pelanggan B", "Rp36 jt", "Kurang Rp1,2 jt", true],
              ["Pelanggan C", "Rp52 jt", "Cocok"],
            ],
          },
          note: {
            icon: "mail",
            title: "Draf untuk Pelanggan B",
            text: "Selamat pagi, pembayaran bulan lalu masih kurang Rp1,2 juta.",
            foot: "Belum dikirim, menunggu dicek tim",
          },
        },
      },
      "forecast-budget": {
        kpi: "Hari kerja untuk satu forecast, dan selisihnya dengan realisasi.",
        metric: {
          value: "29%",
          text: "tim FP&A butuh lebih dari 10 hari kerja untuk menyelesaikan satu forecast.",
          source: "FP&A Trends Survey 2025",
          url: FPA_TRENDS,
        },
        window: {
          title: "Forecast 2027",
          sub: "Tiga skenario",
          badge: "Asumsi tertulis",
          body: {
            kind: "chart",
            figures: [
              ["Volume", "+6%"],
              ["Harga jual", "+4%"],
              ["Biaya bahan", "+5%"],
            ],
          },
        },
      },
    },
    quote: {
      text: "So people are absolutely saying, ‘all right, I’m investing in this, and there’s a lot of really cool things, but I’ve got to be able to show that it’s either helping me monetize or it’s driving efficiency.’",
      name: "Todd McElhatton",
      role: "Chief Operating and Financial Officer, Zuora",
      source: "CFO Dive, 15 Desember 2026",
      url: "https://www.cfodive.com/news/cfos-eye-ai-margin-ahead-2027-zuora-cofo-tech-roi/885949/",
    },
    returns: [
      {
        value: "20%+",
        text: "ROI AI yang dicapai satu dari lima tim finance. Nilai tengahnya baru 10%. Yang hasilnya tinggi mengejar hasil cepat dulu dan rutin menghitungnya.",
        source: "BCG, 280+ eksekutif finance, 2025",
        url: BCG_FINANCE_2025,
      },
      {
        value: "30%+",
        text: "kapasitas tim finance kembali untuk memberi masukan ke bisnis.",
        source: "Klien BCG, 2026",
        url: "https://www.bcg.com/publications/2026/how-ai-first-chief-financial-officers-turn-investment-into-value",
      },
      {
        value: "50%",
        text: "lebih singkat waktu membuat laporan di satu perusahaan.",
        source: "Studi kasus BCG, 2025",
        url: BCG_FINANCE_2025,
      },
    ],
    roi: {
      hours:
        "Waktu untuk menyalin, mencocokkan, dan menulis laporan, per orang",
      people: 5,
      hoursValue: 20,
      salary: 12,
    },
    industries: {
      copy: "Laporan biaya kontraktor tidak sama dengan laporan bank, jadi bahan latihannya juga beda.",
      tiles: {
        "perbankan-keuangan":
          "Laporan manajemen yang penuh tabel dibuatkan narasinya: apa yang berubah dan kenapa.",
        "konstruksi-infrastruktur":
          "Biaya tiap proyek direkap ke satu laporan, lengkap dengan penjelasan pos yang melewati RAB.",
        "pertambangan-energi":
          "Laporan biaya per site dibuatkan drafnya, jadi tidak disusun dari nol setiap bulan.",
      },
    },
    final: "Pekerjaan mana yang paling bikin tim Anda lembur?",
  },
  operations: {
    lead: "Kami latih tim operasional memakai AI untuk merekap laporan lapangan, menulis SOP, dan membandingkan penawaran vendor. Keputusan di lapangan tetap di supervisor Anda.",
    story: {
      title: "Laporan dari 6 lokasi, formatnya beda semua.",
      copy: [
        "Ada yang kirim lewat chat, ada yang foto papan tulis, ada yang pakai Excel sendiri. Satu orang di kantor menyalin semuanya tiap malam. Kalau orang itu cuti, laporan ikut berhenti.",
        "Merekap, merapikan, dan menandai kendala bisa dibantu AI. Itu yang kami latihkan ke tim Anda, supaya masalah di lapangan ketahuan hari itu juga.",
      ],
      group: "Laporan Harian Site",
      when: "Akhir shift",
      caption: "Ilustrasi obrolan laporan lapangan",
      chat: [
        [
          "Site Utara",
          "17.40",
          "Produksi 412 ton. Conveyor 2 sempat berhenti.",
        ],
        ["Site Selatan", "17.52", "Laporannya saya foto ya, printer rusak."],
        [
          "Admin Operasi",
          "18.05",
          "Berhentinya berapa lama? Di format harus ada jamnya.",
          true,
        ],
        ["Gudang", "18.11", "Stok filter tinggal 3. Kapan datang lagi?"],
        [
          "Admin Operasi",
          "18.20",
          "Saya rekap dulu semuanya, nanti malam dikirim.",
          true,
        ],
      ],
    },
    approach: {
      title: "Rekap AI selalu dicek ke laporan aslinya",
      copy: "Tulisan tangan dan singkatan lapangan gampang salah dibaca AI. Jadi selama dua minggu pertama, supervisor mengecek setiap rekap ke laporan asli sebelum rekapnya dipakai.",
      steps: [
        [
          "Pilih satu laporan",
          "Kita bedah satu laporan yang tiap hari disalin ulang: datang dari mana, lewat siapa, dan sering salah di mana.",
        ],
        [
          "Latihan pakai laporan asli",
          "Tim berlatih dengan chat, foto, dan formulir dari lapangan. Setiap angka dicocokkan ke bukti aslinya.",
        ],
        [
          "Pakai di shift berikutnya",
          "Rekap dipakai di pekerjaan sungguhan dan dicek supervisor. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      sop: {
        kpi: "Pekerjaan kritis yang sudah punya SOP, dan rekan yang bisa menjalankannya sendiri.",
        metric: {
          value: "50-75%",
          text: "lebih produktif tim mencari informasi internal dengan bantuan AI, di klien BCG.",
          source: "BCG, 2025",
          url: BCG_PROCUREMENT,
        },
        window: {
          title: "SOP ganti filter",
          sub: "Versi 1",
          badge: "Diuji rekan",
          chip: "Rekaman kerja 18 menit",
          body: {
            kind: "steps",
            rows: [
              ["Matikan mesin dan pasang gembok", "Teknisi", "2 mnt", true],
              ["Buka penutup, cek tekanan", "Teknisi", "5 mnt", true],
              ["Ganti filter", "Teknisi", "8 mnt", true],
              ["Titik cek: foto hasil", "Supervisor", "1 mnt"],
            ],
          },
        },
      },
      "laporan-harian": {
        kpi: "Jam rekap tiap hari, dan kendala yang ketahuan di hari yang sama.",
        window: {
          title: "Rekap harian",
          sub: "6 lokasi",
          badge: "2 perlu dicek",
          chip: "Chat, foto, dan Excel",
          body: {
            kind: "rows",
            rows: [
              ["Site Utara", "412 ton", "Berhenti 40 mnt", true],
              ["Site Selatan", "388 ton", "Normal"],
              ["Site Timur", "405 ton", "Normal"],
              ["Gudang", "3 filter", "Pesan lagi", true],
            ],
          },
        },
      },
      procurement: {
        kpi: "Hari dari penawaran masuk sampai rekomendasi, dan selisih harga yang ketahuan.",
        metric: {
          value: "50%",
          text: "lebih singkat waktu membandingkan dan meringkas penawaran di tim pembelian.",
          source: "BCG, 2025",
          url: BCG_PROCUREMENT,
        },
        window: {
          title: "Penawaran pompa",
          sub: "3 vendor",
          badge: "Dicek ke PDF",
          body: {
            kind: "rows",
            rows: [
              ["Vendor A", "Rp118 jt", "Garansi 2 th"],
              ["Vendor B", "Rp109 jt", "Ongkir terpisah", true],
              ["Vendor C", "Rp121 jt", "Garansi 1 th"],
            ],
          },
          note: {
            icon: "search",
            title: "Vendor B kelihatan paling murah",
            text: "Setelah ongkir, totalnya jadi Rp122 juta.",
            foot: "Sumber: Penawaran B.pdf, halaman 3",
          },
        },
      },
      inventori: {
        kpi: "Barang kosong per bulan, dan nilai stok yang lama tidak bergerak.",
        metric: {
          value: "Menit",
          text: "untuk mencari jalan keluar satu komponen kosong di IBM. Dulu 4 sampai 6 jam.",
          source: "IBM Supply Chain",
          url: IBM_SUPPLY,
        },
        window: {
          title: "Risiko stok",
          sub: "Hari tersisa",
          badge: "2 kritis",
          body: {
            kind: "rank",
            rows: [
              ["Filter oli", 12, "3 hari"],
              ["Sabuk mesin", 20, "5 hari"],
              ["Pelumas", 62, "16 hari"],
              ["Baut M12", 96, "90 hari"],
            ],
          },
          note: {
            icon: "alert",
            title: "Baut M12 menumpuk",
            text: "Gudang Selatan punya stok untuk tiga bulan ke depan.",
            foot: "Dicocokkan dengan stock opname terakhir",
          },
        },
      },
      insiden: {
        kpi: "Waktu dari kejadian sampai laporan selesai, dan insiden yang berulang.",
        window: {
          title: "Pola insiden",
          sub: "Triwulan 4",
          badge: "Divalidasi HSE",
          body: {
            kind: "report",
            headline: "Terpeleset naik sejak musim hujan",
            bars: [28, 34, 30, 52, 70, 86],
            figures: [
              ["Total", "23 kasus"],
              ["Area basah", "14 kasus", true],
              ["Jam rawan", "Subuh"],
            ],
          },
        },
      },
    },
    quote: {
      text: "When mitigating a part shortage, it used to take four to six hours per part number. We’ve brought that down to minutes and made further improvements to seconds.",
      name: "Debbie Powell",
      role: "Digital Supply Chain Transformation Leader, IBM",
      source: "Studi kasus IBM Supply Chain",
      url: IBM_SUPPLY,
    },
    returns: [
      {
        value: "US$160 juta",
        text: "dihemat IBM dari stok, ongkos kirim, dan waktu kerja sejak rantai pasoknya dibantu AI.",
        source: "IBM Supply Chain",
        url: IBM_SUPPLY,
      },
      {
        value: "30%",
        text: "pekerjaan tim pembelian yang bisa dipangkas AI, paling banyak.",
        source: "BCG, 2025",
        url: BCG_PROCUREMENT,
      },
      {
        value: "2 hari",
        text: "waktu proses tagihan di satu perusahaan teknologi. Sebelumnya 20 hari.",
        source: "Bain, 2026",
        url: "https://www.bain.com/insights/ai-is-turning-procurement-into-an-earnings-engine/",
      },
    ],
    roi: {
      hours: "Waktu merekap laporan dan membandingkan dokumen, per orang",
      people: 8,
      hoursValue: 36,
      salary: 8,
    },
    industries: {
      copy: "Laporan tambang tidak sama dengan laporan gudang ritel, jadi bahan latihannya juga beda.",
      tiles: {
        "pertambangan-energi":
          "Laporan shift tiap site direkap jadi satu tabel, kendala alat langsung terlihat.",
        "fmcg-fnb-ritel":
          "Stok gudang dan penjualan toko dibandingkan untuk menandai barang yang hampir kosong.",
        "konstruksi-infrastruktur":
          "Laporan harian proyek disusun dari foto dan catatan mandor, siap dicek site manager.",
      },
    },
    final: "Laporan mana yang tiap hari masih disalin ulang?",
  },
  it: {
    lead: "Kami latih tim IT memakai AI untuk menjawab tiket berulang, menulis dokumentasi, dan membantu coding. Setiap kode dan jawaban tetap direview orang.",
    story: {
      title: "Reset password lagi, tiket ke-37 minggu ini.",
      copy: [
        "Tiket yang sama datang terus, sementara proyek migrasi menunggu. Dokumentasinya terakhir diperbarui dua tahun lalu, jadi setiap masalah ditanyakan ke orang yang sama.",
        "Menulis draf balasan, merapikan dokumentasi, dan membuat unit test bisa dibantu AI. Itu yang kami latihkan, supaya tim punya waktu untuk pekerjaan yang butuh mereka.",
      ],
      group: "IT Support",
      when: "Kamis pagi",
      caption: "Ilustrasi obrolan tim IT",
      chat: [
        ["Karyawan", "09.12", "VPN saya tidak bisa connect lagi."],
        [
          "IT Support",
          "09.15",
          "Coba langkah yang minggu lalu ya. Saya kirim ulang.",
          true,
        ],
        ["Bisnis", "09.21", "Data penjualan per cabang bisa hari ini?"],
        ["Data Engineer", "09.26", "Masih antre 5 permintaan sebelum itu."],
        [
          "Developer",
          "09.30",
          "Ada yang tahu kenapa job malam ini gagal? Runbook-nya kosong.",
        ],
      ],
    },
    approach: {
      title: "Lebih cepat selesai, tetap lewat review",
      copy: "Kode dari AI bisa terlihat rapi tapi salah. Jadi sejak latihan pertama, hasilnya melewati review dan test yang sama dengan kode lain. Data sensitif tidak ditempel ke tools yang belum disetujui.",
      steps: [
        [
          "Pilih satu antrean",
          "Kita bedah satu antrean yang paling panjang: tiket, permintaan data, atau review kode.",
        ],
        [
          "Latihan pakai sistem sendiri",
          "Tim berlatih dengan tiket lama, repo, dan dokumentasi yang ada, sesuai aturan keamanan perusahaan.",
        ],
        [
          "Pakai di sprint berikutnya",
          "Cara kerja baru dipakai di pekerjaan sungguhan dan tetap direview. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      helpdesk: {
        kpi: "Waktu balas pertama, dan tiket yang selesai tanpa eskalasi.",
        metric: {
          value: "86%",
          text: "masalah IT rutin karyawan IBM selesai lewat asisten AI.",
          source: "IBM",
          url: "https://www.ibm.com/case-studies/ibm-transformation/ask-hr",
        },
        window: {
          title: "Tiket VPN",
          sub: "Karyawan B",
          badge: "Menunggu dicek",
          body: {
            kind: "chat",
            rows: [
              ["VPN saya tidak bisa connect sejak ganti password.", true],
              [
                "Password lama masih tersimpan di aplikasi VPN. Hapus profilnya, lalu masuk lagi dengan password baru.",
              ],
            ],
            source: "Dari 12 tiket serupa, belum dikirim",
          },
        },
      },
      dokumentasi: {
        kpi: "Sistem yang dokumentasinya mutakhir, dan pertanyaan berulang ke orang yang sama.",
        metric: {
          value: "45-50%",
          text: "lebih singkat waktu menulis dokumentasi kode dengan AI, dalam uji McKinsey.",
          source: "McKinsey, 2023",
          url: "https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/unleashing-developer-productivity-with-generative-ai",
        },
        window: {
          title: "Runbook job malam",
          sub: "Draf",
          badge: "1 perlu dicek",
          chip: "Kode dan catatan perubahan",
          body: {
            kind: "doc",
            headline: "Kalau job berhenti di tengah",
            lines: [
              ["Cek ruang disk di server batch", "config.yml"],
              ["Jalankan ulang dari langkah 3", "job.py"],
              ["Kabari tim data lewat grup", "Catatan"],
              ["Batas waktu tunggu", "Belum ada", true],
            ],
          },
        },
      },
      coding: {
        kpi: "Waktu dari pull request dibuka sampai digabung, dan bug setelah rilis.",
        metric: {
          value: "15%",
          text: "lebih tinggi porsi pull request yang lolos dan digabung di Accenture dengan Copilot.",
          source: "GitHub, 2024",
          url: COPILOT_ACCENTURE,
        },
        window: {
          title: "hitung-ongkir.ts",
          sub: "Pull request",
          badge: "Direview manusia",
          body: {
            kind: "code",
            lines: [
              ["export function hitungOngkir(berat) {"],
              ["  return berat * tarif;", "del"],
              ["  if (berat <= 0) return 0;", "add"],
              ["  return Math.ceil(berat) * tarif;", "add"],
              ["}"],
            ],
          },
          note: {
            icon: "alert",
            title: "Test yang belum ada",
            text: "Berat 0 dan berat desimal belum diuji.",
            foot: "2 unit test ditambahkan sebagai draf",
          },
        },
      },
      "query-data": {
        kpi: "Hari menunggu data, dan query yang hasilnya cocok dengan laporan lama.",
        window: {
          title: "Penjualan per cabang",
          sub: "SQL",
          badge: "Cocok",
          chip: "Penjualan tiap cabang bulan ini?",
          body: {
            kind: "code",
            lines: [
              ["SELECT cabang, SUM(total)"],
              ["FROM penjualan"],
              ["WHERE bulan = '2026-11'"],
              ["GROUP BY cabang"],
              ["ORDER BY 2 DESC;"],
            ],
          },
        },
      },
      keamanan: {
        kpi: "Tools AI yang sudah dinilai, dan pemakaian di luar daftar.",
        window: {
          title: "Daftar tools AI",
          sub: "Desember",
          badge: "2 ditinjau",
          body: {
            kind: "rows",
            rows: [
              ["Asisten kantor", "Internal", "Disetujui"],
              ["Asisten coding", "Kode", "Disetujui"],
              ["Pencatat rapat", "Suara", "Ditinjau", true],
              ["Pembuat gambar", "Publik", "Ditinjau", true],
            ],
          },
        },
      },
    },
    quote: {
      text: "We look at operating expense reduction, margin improvement, top-line revenue growth, customer satisfaction, and client retention, but at the end of the day it boils down to our earnings contribution.",
      name: "Matt Marze",
      role: "CIO, New York Life Group Benefit Solutions",
      source: "CIO, 2026",
      url: "https://www.cio.com/article/4114010/2026-the-year-ai-roi-gets-real.html",
    },
    returns: [
      {
        value: "26%",
        text: "lebih banyak tugas selesai oleh developer yang memakai asisten coding, dari uji acak di tiga perusahaan.",
        source: "Studi 4.867 developer, MIT dkk.",
        url: COPILOT_RCT,
      },
      {
        value: "<100 ribu",
        text: "chat dan telepon bantuan IT setahun di IBM, turun dari lebih dari sejuta.",
        source: "IBM, 2021-2025",
        url: IBM_IT,
      },
      {
        value: "84%",
        text: "lebih banyak build yang sukses di Accenture setelah memakai Copilot.",
        source: "GitHub, 2024",
        url: COPILOT_ACCENTURE,
      },
    ],
    roi: {
      hours:
        "Waktu untuk tiket berulang, dokumentasi, dan kode rutin, per orang",
      people: 8,
      hoursValue: 36,
      salary: 14,
    },
    industries: {
      copy: "Aturan sistem bank tidak sama dengan sistem toko, jadi bahan latihannya juga beda.",
      tiles: {
        "perbankan-keuangan":
          "Dokumentasi perubahan sistem disusun lebih cepat dan siap ditunjukkan saat audit.",
        "konstruksi-infrastruktur":
          "Tiket dari tim proyek dijawab dari panduan yang sama, di kantor maupun di site.",
        "fmcg-fnb-ritel":
          "Permintaan data penjualan toko dijawab dengan query yang sudah diverifikasi.",
      },
    },
    final: "Antrean mana yang paling lama di tim IT Anda?",
  },
  legal: {
    lead: "Kami latih tim legal memakai AI untuk review awal kontrak, meringkas regulasi, dan menyiapkan draf dokumen. AI menandai, pengacara Anda yang memutuskan.",
    story: {
      title: "Kontraknya 42 halaman, besok harus ditandatangani.",
      copy: [
        "Tim bisnis mengirimnya sore ini, padahal masih ada enam kontrak lain di meja. Review awalnya sama terus: cari klausul yang hilang, denda yang terlalu besar, dan syarat yang tidak sesuai standar.",
        "Mencocokkan ke checklist dan menandai yang menyimpang bisa dibantu AI. Itu yang kami latihkan, supaya waktunya dipakai untuk menilai risikonya.",
      ],
      group: "Permintaan Legal",
      when: "Rabu sore",
      caption: "Ilustrasi permintaan review kontrak",
      chat: [
        [
          "Tim Bisnis",
          "15.48",
          "Kontrak vendor sudah saya email. Bisa selesai besok pagi?",
        ],
        [
          "Legal Counsel",
          "15.55",
          "42 halaman ya? Ada enam lagi di depannya.",
          true,
        ],
        ["Tim Bisnis", "15.57", "Vendornya minta tanda tangan jam 11."],
        [
          "Legal Counsel",
          "16.02",
          "Ini pakai template kita atau template mereka?",
          true,
        ],
        ["Tim Bisnis", "16.05", "Template mereka. Katanya sih standar."],
      ],
    },
    approach: {
      title: "Setiap temuan menunjuk ke pasalnya",
      copy: "AI bisa mengutip aturan yang tidak ada. Jadi sejak latihan pertama, setiap temuan harus menunjuk nomor pasal, lalu dibuka lagi di dokumen aslinya oleh pengacara.",
      steps: [
        [
          "Pilih satu jenis dokumen",
          "Kita bedah satu dokumen yang paling sering masuk, lalu tuliskan klausul apa saja yang wajib dicek.",
        ],
        [
          "Latihan pakai dokumen sendiri",
          "Tim berlatih dengan kontrak dan template perusahaan. Nama pihak dan nilainya disamarkan.",
        ],
        [
          "Pakai di kontrak berikutnya",
          "Checklist dipakai untuk review awal, keputusan akhir tetap di pengacara. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      "review-kontrak": {
        kpi: "Jam review awal per kontrak, dan temuan penting yang terlewat.",
        metric: {
          value: "3,1 jam",
          text: "rata-rata waktu tim legal perusahaan untuk mereview satu kontrak.",
          source: "LegalOn, 452 responden, 2026",
          url: LEGALON,
        },
        window: {
          title: "Kontrak vendor",
          sub: "42 halaman",
          badge: "2 temuan",
          body: {
            kind: "doc",
            headline: "Dicocokkan dengan 18 klausul wajib",
            lines: [
              ["Jangka waktu dan perpanjangan", "Pasal 3"],
              ["Denda telat 5% per hari", "Pasal 9", true],
              ["Kerahasiaan data", "Pasal 12"],
              ["Batas tanggung jawab tidak ada", "Hilang", true],
            ],
          },
        },
      },
      "riset-regulasi": {
        kpi: "Hari dari aturan terbit sampai unit tahu dampaknya.",
        window: {
          title: "Peraturan baru",
          sub: "Dampak ke unit",
          badge: "Rujuk pasal",
          body: {
            kind: "rows",
            rows: [
              ["Marketing", "Pasal 7", "Ubah formulir", true],
              ["HR", "Pasal 11", "Ubah kontrak", true],
              ["Finance", "Pasal 15", "Tidak berubah"],
              ["IT", "Pasal 20", "Simpan log", true],
            ],
          },
          note: {
            icon: "check",
            title: "Dicek ke teks resmi",
            text: "Setiap pasal dibuka ulang di dokumen aslinya.",
            foot: "Dicek legal counsel sebelum dibagikan",
          },
        },
      },
      drafting: {
        kpi: "Waktu dari permintaan sampai draf siap, dan revisi per dokumen.",
        metric: {
          value: "79%",
          text: "tim legal merasa tugas rutinnya lebih cepat selesai dengan AI.",
          source: "LegalOn, 452 responden, 2026",
          url: LEGALON,
        },
        window: {
          title: "NDA dua pihak",
          sub: "Dari template",
          badge: "Draf",
          chip: "Template induk legal",
          body: {
            kind: "steps",
            rows: [
              ["Nama dan alamat para pihak", "Data vendor", "Terisi", true],
              ["Tujuan kerja sama", "Email bisnis", "Terisi", true],
              ["Masa kerahasiaan 2 tahun", "Template", "Terisi", true],
              ["Hukum yang berlaku", "Counsel", "Cek"],
            ],
          },
        },
      },
      "pemetaan-data-pribadi": {
        kpi: "Unit yang sudah dipetakan, dan proses yang dasar hukumnya belum jelas.",
        window: {
          title: "Peta data pribadi",
          sub: "UU PDP",
          badge: "2 perlu dicek",
          body: {
            kind: "rows",
            rows: [
              ["Data pelamar", "HR", "Persetujuan"],
              ["Nomor pelanggan", "Sales", "Kontrak"],
              ["Rekaman CCTV", "Security", "Belum jelas", true],
              ["Daftar tamu", "Resepsionis", "Belum jelas", true],
            ],
          },
        },
      },
    },
    quote: {
      text: "The legal department’s ability to combine enhanced technology with skilled deployment has saved hundreds of thousands of dollars annually while reducing the risk of legal bottlenecks and maximizing business agility.",
      name: "Eric Dodson Greenberg",
      role: "General Counsel, Cox Media Group",
      source: "Bloomberg Law, Agustus 2025",
      url: BLOOMBERG_LAW,
    },
    returns: [
      {
        value: "50-130%",
        text: "lebih produktif di lima dari enam tugas hukum, dari uji acak pada mahasiswa hukum yang memakai AI.",
        source: "University of Minnesota & Michigan",
        url: "https://scholarship.law.umn.edu/faculty_articles/1207",
      },
      {
        value: "30 menit",
        text: "review satu perjanjian waralaba di Orangetheory. Sebelumnya lebih dari 2 jam.",
        source: "Bloomberg Law, 2025",
        url: BLOOMBERG_LAW,
      },
      {
        value: "67%",
        text: "tim legal lebih cepat menjawab permintaan bisnis setelah memakai AI.",
        source: "LegalOn, 2026",
        url: LEGALON,
      },
    ],
    roi: {
      hours: "Waktu review awal, riset, dan menyusun draf, per orang",
      people: 4,
      hoursValue: 44,
      salary: 15,
    },
    industries: {
      copy: "Perjanjian kredit tidak sama dengan kontrak subkon, jadi bahan latihannya juga beda.",
      tiles: {
        "perbankan-keuangan":
          "Aturan baru regulator diringkas per unit, lengkap dengan pasal yang harus ditindaklanjuti.",
        "konstruksi-infrastruktur":
          "Kontrak subkon dicocokkan dengan klausul standar sebelum masuk tahap tanda tangan.",
        "pertambangan-energi":
          "Syarat izin dan kewajiban pelaporan dipetakan jadi daftar dengan tenggatnya.",
      },
    },
    final: "Dokumen mana yang paling sering menumpuk di meja legal?",
  },
  "customer-service": {
    lead: "Kami latih tim customer service memakai AI untuk menyiapkan jawaban, merapikan artikel bantuan, dan membaca pola keluhan. Pelanggan tetap dilayani orang.",
    story: {
      title: "Satu pertanyaan, tiga agen, tiga jawaban.",
      copy: [
        "Pelanggan bertanya soal refund. Agen pertama bilang 3 hari, agen kedua 7 hari, agen ketiga minta menunggu. Artikel bantuannya ada, tapi terakhir diperbarui tahun lalu, jadi semua bertanya ke senior.",
        "Mencari jawaban di kebijakan, merangkum kasus, dan mengelompokkan keluhan bisa dibantu AI. Itu yang kami latihkan, supaya agen fokus mendengarkan pelanggan.",
      ],
      group: "Tim CS Shift Siang",
      when: "Jam ramai",
      caption: "Ilustrasi obrolan tim customer service",
      chat: [
        ["Agen A", "12.20", "Refund kartu kredit berapa hari ya?"],
        ["Agen B", "12.21", "Setahu saya 7 hari kerja."],
        ["Agen C", "12.22", "Bukannya sekarang sudah 14?"],
        [
          "Team Leader",
          "12.30",
          "14 hari sejak November. Artikelnya belum diubah.",
          true,
        ],
        [
          "Agen A",
          "12.31",
          "Waduh, tadi sudah telanjur bilang 7 ke dua pelanggan.",
        ],
      ],
    },
    approach: {
      title: "Agen baru menjawab sebaik agen senior",
      copy: "AI bisa menjanjikan hal yang tidak ada di kebijakan. Jadi setiap template disetujui team leader, menunjuk ke kebijakan terbaru, dan dikirim oleh agen, bukan otomatis.",
      steps: [
        [
          "Pilih satu kategori tiket",
          "Kita bedah satu pertanyaan yang paling sering masuk, lalu kumpulkan jawaban terbaik dari agen senior.",
        ],
        [
          "Latihan pakai tiket lama",
          "Tim berlatih dengan percakapan sungguhan. Nama dan nomor pelanggan disamarkan.",
        ],
        [
          "Pakai di shift berikutnya",
          "Template dipakai agen dan dipantau lewat skor QA. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
        ],
      ],
    },
    acts: {
      "template-jawaban": {
        kpi: "Skor QA antar agen, dan waktu balas pertama.",
        metric: {
          value: "30%",
          text: "lebih banyak kasus selesai per jam di tangan agen baru yang dibantu AI.",
          source: "Quarterly Journal of Economics, 2025",
          url: SUPPORT_STUDY,
        },
        window: {
          title: "Refund kartu kredit",
          sub: "Template",
          badge: "Disetujui",
          body: {
            kind: "chat",
            rows: [
              ["Refund saya kok belum masuk?", true],
              [
                "Mohon maaf sudah menunggu, Kak. Refund kartu kredit masuk paling lama 14 hari kerja. Boleh saya cek nomor pesanannya?",
              ],
            ],
            source: "Kebijakan Refund, berlaku November 2026",
          },
        },
      },
      "knowledge-base": {
        kpi: "Artikel yang punya pemilik, dan pertanyaan agen ke senior.",
        window: {
          title: "Artikel bantuan",
          sub: "48 artikel",
          badge: "2 usang",
          body: {
            kind: "rows",
            rows: [
              ["Lama refund", "Nov 2025", "Perbarui", true],
              ["Ubah alamat", "Okt 2026", "Mutakhir"],
              ["Klaim garansi", "Jan 2025", "Perbarui", true],
              ["Poin member", "Des 2026", "Mutakhir"],
            ],
          },
        },
      },
      "analisis-keluhan": {
        kpi: "Keluhan berulang per bulan, dan penyebab yang sudah ditangani unit terkait.",
        window: {
          title: "Keluhan Desember",
          sub: "2.180 tiket",
          badge: "4 tema",
          body: {
            kind: "rank",
            rows: [
              ["Pengiriman", 92, "41%"],
              ["Refund", 60, "27%"],
              ["Aplikasi", 42, "19%"],
              ["Produk", 28, "13%"],
            ],
          },
          note: {
            icon: "search",
            title: "Kenapa pengiriman naik?",
            text: "Kebanyakan dari satu gudang, mulai minggu kedua.",
            foot: "50 tiket per tema dicek manual",
          },
        },
      },
      "qa-percakapan": {
        kpi: "Percakapan yang ikut dinilai, dan selisih skor AI dengan penilai manusia.",
        metric: {
          value: "2 bulan",
          text: "pengalaman agen dengan bantuan AI setara agen lain yang sudah bekerja 6 bulan lebih.",
          source: "Quarterly Journal of Economics, 2025",
          url: SUPPORT_STUDY,
        },
        window: {
          title: "Skor QA",
          sub: "Agen A",
          badge: "Dicek tim QA",
          body: {
            kind: "scale",
            rows: [
              ["Kaku", "Ramah", 84],
              ["Menebak", "Sesuai SOP", 72],
              ["Menggantung", "Tuntas", 48],
            ],
          },
          note: {
            icon: "check",
            title: "Bahan coaching",
            text: "Tutup percakapan dengan langkah berikutnya dan tenggatnya.",
            foot: "Dari 40 percakapan minggu ini",
          },
        },
      },
      eskalasi: {
        kpi: "Kasus yang dikembalikan karena kurang data, dan waktu sampai selesai.",
        window: {
          title: "Eskalasi ke gudang",
          sub: "Kasus 2081",
          badge: "Lengkap",
          chip: "23 pesan selama 4 hari",
          body: {
            kind: "doc",
            headline: "Paket hilang, pelanggan minta kirim ulang",
            lines: [
              ["Pesanan 12 Desember, dikirim 13 Desember", "Sistem"],
              ["Status berhenti di gudang Surabaya", "Resi"],
              ["Sudah dijanjikan kabar hari ini", "Chat"],
              ["Butuh keputusan: kirim ulang atau refund", "Hari ini", true],
            ],
          },
        },
      },
    },
    quote: {
      text: "These are huge numbers. I’ve done lots of work on the introduction of new information technology over the years, and often companies are happy to get 1% or 2% productivity gains.",
      name: "Erik Brynjolfsson",
      role: "Profesor, Stanford University",
      source: "Stanford GSB, Oktober 2023",
      url: "https://www.gsb.stanford.edu/insights/generative-ai-can-boost-productivity-without-replacing-workers",
    },
    returns: [
      {
        value: "15%",
        text: "lebih banyak masalah pelanggan selesai per jam setelah agen dibantu AI. Agen baru paling terbantu.",
        source: "Studi 5.172 agen CS, 2025",
        url: SUPPORT_STUDY,
      },
      {
        value: "~40%",
        text: "kenaikan penjualan lewat tim layanan Verizon sejak agennya dibantu AI.",
        source: "Reuters, 2025",
        url: "https://www.thestar.com.my/tech/tech-news/2025/04/09/verizon-says-google-ai-for-customer-service-agents-has-led-to-sales-jump",
      },
      {
        value: "35 menit",
        text: "rata-rata satu percakapan setelah agen dibantu AI. Sebelumnya 43 menit.",
        source: "Studi 5.172 agen CS, 2025",
        url: SUPPORT_STUDY,
      },
    ],
    roi: {
      hours: "Waktu mencari jawaban dan menulis ringkasan kasus, per orang",
      people: 15,
      hoursValue: 40,
      salary: 6,
    },
    industries: {
      copy: "Keluhan nasabah bank tidak sama dengan keluhan pembeli makanan, jadi bahan latihannya juga beda.",
      tiles: {
        "perbankan-keuangan":
          "Pertanyaan nasabah dijawab dari kebijakan terbaru, tanpa membuka data rekening ke AI.",
        "fmcg-fnb-ritel":
          "Keluhan dari marketplace dan media sosial dikelompokkan per produk dan per toko.",
      },
    },
    final: "Pertanyaan mana yang jawabannya masih beda-beda?",
  },
};

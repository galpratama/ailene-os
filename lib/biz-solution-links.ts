// Small navigation payload; page copy stays in the server page modules.
export const solutionLinkGroups = [
  {
    label: "Per industri",
    items: [
      {
        name: "Konstruksi & BUMN Karya",
        hint: "Tender, proyek, dan Human Capital",
        href: "/industri/konstruksi-infrastruktur",
      },
      {
        name: "Pertambangan & Energi",
        hint: "Site, maintenance, dan pelaporan",
        href: "/industri/pertambangan-energi",
      },
      {
        name: "Perbankan & Jasa Keuangan",
        hint: "Nasabah, risiko, dan kepatuhan",
        href: "/industri/perbankan-keuangan",
      },
      {
        name: "FMCG, F&B & Ritel",
        hint: "Konten, stok, dan outlet",
        href: "/industri/fmcg-fnb-ritel",
      },
      {
        name: "Semua industri",
        hint: "Pilih konteks industri Anda",
        href: "/industri",
      },
    ],
  },
  {
    label: "Per divisi",
    items: [
      {
        name: "Marketing & Communications",
        hint: "Iklan, konten, dan video",
        href: "/specialist/marketing",
      },
      {
        name: "Finance & Accounting",
        hint: "Laporan, varians, dan closing",
        href: "/specialist/finance",
      },
      {
        name: "Human Capital / HR",
        hint: "Rekrutmen, onboarding, kebijakan",
        href: "/specialist/human-capital",
      },
      {
        name: "Executive & Leadership",
        hint: "Briefing, skenario, kebijakan AI",
        href: "/specialist/executive",
      },
      {
        name: "Semua 9 divisi",
        hint: "Aktivitas, output, dan silabus",
        href: "/specialist",
      },
    ],
  },
] as const;

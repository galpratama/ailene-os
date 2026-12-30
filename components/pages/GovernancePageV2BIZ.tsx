import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import "@/app/biz-governance.css";
import AppButton from "@/components/buttons/AppButton";
import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import {
  SolutionCrumbsBIZ,
  SolutionSectionBIZ,
} from "@/components/elements/SolutionContentBIZ";
import SpecialistChatBIZ from "@/components/elements/SpecialistChatBIZ";
import GovernanceJourneyBIZ from "@/components/static-sections/GovernanceJourneyBIZ";
import GovernanceLawBIZ from "@/components/static-sections/GovernanceLawBIZ";
import GovernancePolicyBIZ from "@/components/static-sections/GovernancePolicyBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import SpecialistStoryBIZ from "@/components/static-sections/SpecialistStoryBIZ";
import { hostGrotesk } from "@/lib/biz-fonts";
import type { SpecialistContent } from "@/lib/biz-specialist";
import {
  FileCheck2,
  FileLock2,
  ListChecks,
  PenLine,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";

const story: SpecialistContent["story"] = {
  title: "“Data pelanggan boleh dimasukkan ke AI, nggak?”",
  copy: [
    "Kalau aturannya belum ada, setiap orang menebak sendiri. Ada yang tidak berani memakai AI, ada yang sudah mengunggah file pelanggan tanpa bertanya.",
    "Karena itu aturan datanya kita selesaikan sebelum kelas pertama, bersama tim IT dan Legal Anda.",
  ],
  group: "Grup Tim Sales",
  when: "Selasa siang",
  caption: "Ilustrasi obrolan di kantor yang belum punya aturan AI",
  chat: [
    [
      "Rina",
      "13.05",
      "Data pelanggan boleh aku masukin ke ChatGPT nggak, buat direkap?",
      true,
    ],
    ["Dimas", "13.07", "Aku udah dari minggu lalu. Emang nggak boleh?"],
    ["Rina", "13.08", "Nggak tahu. Ada aturannya nggak sih?", true],
    ["Bu Sari", "13.15", "Aku tanya IT dulu ya."],
    ["Bu Sari", "14.40", "Kata IT belum ada aturannya. Jangan dulu."],
  ],
};

const papers: { icon: LucideIcon; title: string; copy: string }[] = [
  {
    icon: PenLine,
    title: "NDA",
    copy: "Kami tanda tangani sebelum menerima materi apa pun dari Anda.",
  },
  {
    icon: FileLock2,
    title: "DPA",
    copy: "Perjanjian pemrosesan data, untuk direview tim Legal Anda.",
  },
  {
    icon: ListChecks,
    title: "Daftar tools",
    copy: "IT Anda yang menentukan AI mana yang boleh dipakai di kelas.",
  },
  {
    icon: FileCheck2,
    title: "Kebijakan AI",
    copy: "Disusun bersama tim Anda, lalu dipakai di setiap lab.",
  },
];

const faq = [
  [
    "Apakah Ailene perlu akses ke sistem internal kami?",
    "Tidak untuk training. Peserta memakai dokumen dan ekspor data yang sudah disamarkan. Kalau nanti ada otomasi yang tersambung ke sistem Anda, aksesnya dibahas terpisah bersama IT.",
  ],
  [
    "AI mana yang dipakai, dan akun siapa?",
    "Yang sudah disetujui IT Anda, seperti Copilot, Gemini, ChatGPT, atau Claude, dengan akun perusahaan. Kami tidak menjual lisensi AI.",
  ],
  [
    "Apakah data kami dipakai untuk melatih model AI?",
    "Itu tergantung jenis lisensi dan pengaturan akun Anda, dan tiap penyedia berbeda. Sebaiknya IT Anda mengeceknya sebelum kelas. Ini juga alasan akun pribadi tidak dipakai.",
  ],
  [
    "Data apa yang tersimpan di LMS?",
    "Nama dan email peserta, nilai tes, progres belajar, dan hasil latihan yang mereka kirim. Contoh pekerjaan harus disamarkan dulu, dan peserta diminta memastikannya sebelum mengirim.",
  ],
  [
    "Siapa yang bisa melihat nilai peserta?",
    "Peserta melihat nilainya sendiri. Champion melihat anggota timnya. HC dan Direksi melihat semua departemen.",
  ],
  [
    "Dokumen kami terlalu rahasia, disamarkan pun tidak boleh. Bagaimana?",
    "Latihannya bisa memakai contoh publik atau dokumen buatan yang formatnya mirip.",
  ],
  [
    "Kami belum punya kebijakan AI. Harus dibuat dulu?",
    "Tidak harus selesai sebelum menghubungi kami. Drafnya bisa kita susun bersama di tahap Consult, sebelum kelas dimulai.",
  ],
];

export default function GovernancePageV2BIZ() {
  return (
    <ShellV2BIZ
      page="governance"
      className={`biz-theme-specialist ${hostGrotesk.variable}`}
    >
      <div className="biz-solutions">
        <section className="hero liquid">
          <div className="grain" aria-hidden="true" />
          <div className="wrap">
            <SolutionCrumbsBIZ items={[["Keamanan data", "/governance"]]} />
            <div className="hero-grid gov-hero">
              <div>
                <h1>
                  <span className="h1-pre">Keamanan data</span>
                  IT dan Legal pasti bertanya. Jawabannya di sini.
                </h1>
                <p className="who">
                  Data apa yang boleh masuk ke AI, akun siapa yang dipakai, dan
                  apa yang ditandatangani sebelum hari pertama.
                </p>
                <div className="btns">
                  <ConsultButtonV2BIZ
                    preselect={{ moment: "pdp" }}
                    placement="hero"
                    className="btn"
                  >
                    Konsultasi gratis 20 menit
                  </ConsultButtonV2BIZ>
                  <AppButton
                    href="#tanya"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat tanya jawabnya
                  </AppButton>
                </div>
              </div>
              <Image
                className="hero-art float"
                src="/biz/v2/governance-hero.webp"
                alt=""
                width={1400}
                height={1200}
                preload
              />
            </div>
          </div>
        </section>
        <SpecialistStoryBIZ title={story.title} copy={story.copy}>
          <SpecialistChatBIZ story={story} />
        </SpecialistStoryBIZ>
        <GovernanceJourneyBIZ />
        <GovernancePolicyBIZ />
        <section className="band alt" aria-labelledby="beres-h">
          <div className="wrap">
            <div className="gov-ready">
              <div className="halftone" aria-hidden="true" />
              <h2 id="beres-h">Empat hal yang beres sebelum hari pertama</h2>
              <ul>
                {papers.map(({ icon: Icon, title, copy }) => (
                  <li key={title}>
                    <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        <GovernanceLawBIZ />
        <div id="tanya">
          <SolutionSectionBIZ
            title="Yang biasa ditanyakan IT dan Legal"
            id="tanya-h"
            tone="alt"
          >
            <div className="faq">
              {faq.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </SolutionSectionBIZ>
        </div>
        <SolutionCTABIZ
          title="Ajak tim IT dan Legal sekalian"
          body="Bawa pertanyaan mereka ke konsultasi 20 menit. Kita bahas data apa yang boleh dipakai dan aturan mana yang perlu disusun dulu."
          ctaId="governance"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}

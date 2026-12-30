import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import "@/app/biz-specialist-hub.css";
import AppButton from "@/components/buttons/AppButton";
import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import DivisionCardBIZ from "@/components/elements/DivisionCardBIZ";
import IndustryCardBIZ from "@/components/elements/IndustryCardBIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import {
  SolutionCrumbsBIZ,
  SolutionFAQBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
  SolutionServicesBIZ,
} from "@/components/elements/SolutionContentBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import SpecialistApproachBIZ from "@/components/static-sections/SpecialistApproachBIZ";
import SpecialistSyllabusBIZ from "@/components/static-sections/SpecialistSyllabusBIZ";
import { hostGrotesk } from "@/lib/biz-fonts";
import { v2Faqs } from "@/lib/biz-programs-v2";
import {
  solutionDivisions,
  solutionIndustries,
  solutionSchema,
} from "@/lib/biz-solutions";
import { getSpecialistContent } from "@/lib/biz-specialist";
import { absoluteURL } from "@/lib/site";
import Image from "next/image";

export const specialistTitle =
  "Training AI per Divisi: Executive, Sales, Marketing, HR, IT, Legal";
export const specialistDescription =
  "Training AI Ailene disesuaikan per divisi: pekerjaan yang dilatihkan, hasil yang dibawa pulang, dan cara mengeceknya untuk Executive, Sales, Marketing, HR, Finance, Operations, IT, Legal, dan Customer Service.";

const order = [
  "human-capital",
  "finance",
  "marketing",
  "sales",
  "operations",
  "executive",
  "legal",
  "it",
  "customer-service",
];
const divisions = order.map((slug) =>
  solutionDivisions.find((d) => d.slug === slug)!,
);

const approach = {
  title: "Pekerjaannya beda, cara latihannya sama",
  copy: "AI bisa salah, di divisi mana pun. Jadi setiap latihan punya langkah mengecek, dan keputusan akhirnya tetap di orangnya.",
  steps: [
    [
      "Cari yang paling menyita waktu",
      "Kami bicara dengan tim dan atasannya, lalu memetakan pekerjaan yang paling sering berulang.",
    ],
    [
      "Latihan pakai bahan sendiri",
      "Peserta memakai dokumen dan file yang mereka pegang tiap minggu. Datanya disamarkan lebih dulu.",
    ],
    [
      "Pulang membawa hasil kerja",
      "Hasil latihan dipakai di pekerjaan berikutnya. Perkembangannya kami laporkan tiap kuartal lewat Rapor AI.",
    ],
  ] as [string, string][],
};

const shared = [
  "Apakah peserta perlu bisa coding?",
  "Berapa lama programnya?",
  "Tools AI apa yang dipakai? Apakah perlu membeli lisensi baru?",
  "Bagaimana keamanan data perusahaan kami?",
];
const faq = [
  [
    "Sebaiknya mulai dari divisi mana?",
    "Dari divisi yang pekerjaannya paling sering berulang dan atasannya siap ikut mengawal. Di konsultasi 20 menit, kita pilih satu dulu. Divisi lain bisa menyusul.",
  ],
  [
    "Bisa beberapa divisi ikut sekaligus?",
    "Bisa. Contoh latihannya tetap mengikuti pekerjaan tiap divisi. Satu kohort, yaitu kelompok yang ikut bersamaan, dimulai dari 15 peserta.",
  ],
  ...v2Faqs
    .filter(({ question }) => shared.includes(question))
    .map(({ question, answer }) => [question, answer]),
  [
    "Kemampuan peserta diukur pakai apa?",
    "Kemampuan peserta dipetakan dengan kerangka CFTE, dan dampak programnya ditinjau dengan model Kirkpatrick. Keduanya dijelaskan di halaman Framework.",
  ],
];

export default function SpecialistPageBIZ() {
  return (
    <ShellV2BIZ
      page="specialist"
      className={`biz-theme-specialist ${hostGrotesk.variable}`}
    >
      <div className="biz-solutions">
        <SolutionSchemaBIZ
          data={solutionSchema(
            "/specialist",
            specialistTitle,
            specialistDescription,
            [["Per divisi", "/specialist"]],
            [
              {
                "@type": "CollectionPage",
                name: specialistTitle,
                url: absoluteURL("/specialist"),
                mainEntity: {
                  "@type": "ItemList",
                  itemListElement: divisions.map((d, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    name: d.name,
                    url: absoluteURL(`/specialist/${d.slug}`),
                  })),
                },
              },
              {
                "@type": "FAQPage",
                mainEntity: faq.map(([q, a]) => ({
                  "@type": "Question",
                  name: q,
                  acceptedAnswer: { "@type": "Answer", text: a },
                })),
              },
            ],
          )}
        />
        <section className="hero liquid">
          <div className="grain" aria-hidden="true" />
          <div className="wrap">
            <SolutionCrumbsBIZ items={[["Per divisi", "/specialist"]]} />
            <div className="hero-grid hub-hero">
              <div>
                <h1>
                  <span className="h1-pre">Training AI per divisi</span>
                  Beda tim,
                  <br />
                  beda latihannya.
                </h1>
                <p className="who">
                  Finance berlatih dengan laporan bulanannya, HR dengan SOP
                  kantor, Legal dengan kontraknya. Pilih divisi Anda dan lihat
                  apa yang dikerjakan di kelas.
                </p>
                <div className="btns">
                  <AppButton
                    href="#konsultasi"
                    variant="forestV2"
                    size="cta"
                    className="btn"
                    trackPlacement="hero"
                    ctaId="hub_specialist_hero_konsultasi"
                  >
                    Konsultasi gratis 20 menit
                  </AppButton>
                  <AppButton
                    href="#divisi"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Pilih divisi Anda
                  </AppButton>
                </div>
              </div>
              <Image
                className="hero-art float"
                src="/biz/specialist/hub.webp"
                alt=""
                width={1400}
                height={1200}
                preload
              />
            </div>
          </div>
        </section>

        <SolutionSectionBIZ
          title="Mana yang mirip dengan tim Anda?"
          copy="Sembilan divisi, dengan hari kerja yang mungkin Anda kenal."
          id="divisi"
        >
          <ul className="hub-divs">
            {divisions.map((d) => (
              <li key={d.slug}>
                <DivisionCardBIZ
                  division={d}
                  copy={getSpecialistContent(d.slug).story.title}
                />
              </li>
            ))}
          </ul>
          <div className="hub-none">
            <p>
              <b>Divisi Anda belum ada?</b> Latihannya kami susun dari pekerjaan
              yang ingin diperbaiki.
            </p>
            <ConsultButtonV2BIZ
              preselect={{ interest: "train", program: "specialist_lain" }}
              placement="programs"
              variant="outlineV2"
            >
              Bahas divisi lain
            </ConsultButtonV2BIZ>
          </div>
        </SolutionSectionBIZ>

        <SpecialistSyllabusBIZ divisions={divisions} />
        <SpecialistApproachBIZ slug="specialist" approach={approach} />

        <SolutionSectionBIZ
          title="Contohnya juga mengikuti industri Anda"
          copy="Laporan finance di kontraktor tidak sama dengan di bank. Bahan latihannya kami sesuaikan."
          id="ind-h"
        >
          <div className="ind-cards small hub-inds">
            {solutionIndustries.map((i) => (
              <IndustryCardBIZ key={i.slug} industry={i} />
            ))}
          </div>
        </SolutionSectionBIZ>
        <SolutionSectionBIZ
          title="Mulai dari satu divisi dulu"
          copy="Kalau di satu divisi sudah terbukti jalan, divisi berikutnya lebih mudah menyusul."
          id="prog-h"
          tone="alt"
          split
        >
          <div>
            <SolutionServicesBIZ
              team="Anda"
              copies={[
                "Kita petakan pekerjaan tiap divisi, pilih mana yang dikerjakan dulu, dan susun aturan pemakaian AI-nya.",
                "Tim berlatih dengan pekerjaannya sendiri. Bisa 1 sesi, 2 sesi, atau Transformation Sprint 10 minggu.",
                "Yang sudah terbukti di kelas kami jadikan alur kerja otomatis di sistem Anda.",
              ]}
            />
          </div>
        </SolutionSectionBIZ>
        <SolutionFAQBIZ faq={faq} tone="" />
        <SolutionCTABIZ
          title="Tim mana yang mau dibantu lebih dulu?"
          body="Ceritakan ke kami. Dalam 20 menit, kita pilih satu divisi dan satu pekerjaan yang paling cepat terasa hasilnya."
          ctaId="hub_specialist"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}

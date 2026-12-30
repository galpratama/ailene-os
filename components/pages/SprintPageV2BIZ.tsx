import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import "@/app/biz-sprint.css";
import AppButton from "@/components/buttons/AppButton";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import {
  SolutionCrumbsBIZ,
  SolutionFAQBIZ,
} from "@/components/elements/SolutionContentBIZ";
import SpecialistChatBIZ from "@/components/elements/SpecialistChatBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import SpecialistStoryBIZ from "@/components/static-sections/SpecialistStoryBIZ";
import SprintBoardBIZ from "@/components/static-sections/SprintBoardBIZ";
import SprintCompareBIZ from "@/components/static-sections/SprintCompareBIZ";
import SprintOutputsBIZ from "@/components/static-sections/SprintOutputsBIZ";
import SprintPhasesBIZ from "@/components/static-sections/SprintPhasesBIZ";
import { hostGrotesk } from "@/lib/biz-fonts";
import { v2Faqs } from "@/lib/biz-programs-v2";
import type { SpecialistContent } from "@/lib/biz-specialist";
import Image from "next/image";

const facts = [
  ["10", "minggu, dari pengukuran awal sampai Demo Day"],
  ["8", "lab praktik di pekerjaan peserta sendiri"],
  ["15", "peserta, jumlah minimal satu kohort"],
  ["1", "champion internal untuk setiap 15 peserta"],
];

const story: SpecialistContent["story"] = {
  title: "Training-nya ramai. Sebulan kemudian, siapa yang masih pakai?",
  copy: [
    "Pesertanya senang, sertifikatnya sudah dibagikan. Lalu Direksi bertanya hasilnya, dan yang ada cuma daftar hadir.",
    "Sprint dibuat untuk pertanyaan itu. Tim memakai AI di pekerjaannya sendiri selama sepuluh minggu, dan setiap hasilnya dicatat.",
  ],
  group: "Direksi & HC",
  when: "Senin pagi",
  caption: "Ilustrasi obrolan setelah training",
  chat: [
    ["Direktur", "08.12", "Training AI bulan lalu hasilnya apa ya?"],
    ["HC Manager", "08.20", "60 orang ikut, Pak. Feedback-nya bagus.", true],
    ["Direktur", "08.21", "Yang sekarang dipakai buat kerja berapa orang?"],
    ["HC Manager", "08.34", "Itu belum kami data.", true],
    ["Direktur", "08.35", "Minggu depan bawa angkanya ke rapat ya."],
  ],
};

export default function SprintPageV2BIZ() {
  return (
    <ShellV2BIZ
      page="sprint"
      className={`biz-theme-specialist ${hostGrotesk.variable}`}
    >
      <div className="biz-solutions">
        <section className="hero liquid">
          <div className="grain" aria-hidden="true" />
          <div className="wrap">
            <SolutionCrumbsBIZ items={[["Transformation Sprint", "/sprint"]]} />
            <div className="hero-grid sprint-hero">
              <div>
                <h1>
                  <span className="h1-pre">Transformation Sprint</span>
                  10 minggu, ditutup dengan angka.
                </h1>
                <p className="who">
                  Tim Anda berlatih AI di pekerjaannya sendiri, didampingi rekan
                  yang sudah dilatih. Di minggu 10, hasilnya dibawa ke Direksi.
                </p>
                <div className="btns">
                  <AppButton
                    href="#konsultasi"
                    variant="forestV2"
                    size="cta"
                    className="btn"
                    trackPlacement="hero"
                    ctaId="sprint_hero_konsultasi"
                  >
                    Konsultasi gratis 20 menit
                  </AppButton>
                  <AppButton
                    href="#jadwal"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat jadwalnya
                  </AppButton>
                </div>
              </div>
              <Image
                className="hero-art float"
                src="/biz/v2/sprint-hero.webp"
                alt=""
                width={1400}
                height={1200}
                preload
              />
            </div>
          </div>
        </section>
        <section aria-label="Sprint dalam angka">
          <ul className="wrap sprint-facts">
            {facts.map(([value, text]) => (
              <li key={value}>
                <strong>{value}</strong>
                {text}
              </li>
            ))}
          </ul>
        </section>
        <SpecialistStoryBIZ title={story.title} copy={story.copy}>
          <SpecialistChatBIZ story={story} />
        </SpecialistStoryBIZ>
        <SprintBoardBIZ />
        <SprintPhasesBIZ />
        <SprintOutputsBIZ />
        <SprintCompareBIZ />
        <SolutionFAQBIZ
          faq={v2Faqs.map(({ question, answer }) => [question, answer])}
        />
        <section className="band tight" aria-label="Lihat juga">
          <div className="wrap">
            <div className="tiles ind-more">
              <a className="tile" href="/specialist">
                <h3>Isi latihan per divisi</h3>
                <p>
                  Pekerjaan yang dilatihkan di sembilan divisi, dari Executive
                  sampai Customer Service.
                </p>
                <span className="go">Lihat per divisi</span>
              </a>
              <a className="tile" href="/lms">
                <h3>LMS yang dipakai selama Sprint</h3>
                <p>
                  Tempat peserta mengirim use case dan champion memeriksanya,
                  dengan logo perusahaan Anda.
                </p>
                <span className="go">Lihat LMS</span>
              </a>
            </div>
          </div>
        </section>
        <SolutionCTABIZ
          title="Siapa 15 orang pertama Anda?"
          body="Ceritakan ke kami. Dalam 20 menit, kita pilih divisi yang mulai duluan dan target yang mau dibawa ke Direksi."
          ctaId="sprint"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
